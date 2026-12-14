import { find, Node } from "cc";
import OBT_UIManager from "../Manager/OBT_UIManager";
import { CHRInfo, GamePlayEvent, ITEM_QUALITY, ItemCardUIConfigMap, ItemInfo, SaveDoc } from "../Common/Namespace";
import DBManager from "./DBManager";
import { copyObject, getRandomNumber } from "../Common/utils";
import ProcessManager from "./ProcessManager";
import OBT from "../OBT";
import CHRManager from "./CHRManager";
import { Item_def } from "../Controllers/GamePlay/Items/Item_def";
import WarCoreManager from "./WarCoreManager";
import RateConfigManager from "./RateConfigManager";
import ItemBasic from "../Controllers/GamePlay/Items/ItemBasic";

interface GetRandomItemConfig {
    ignoreKeyList?: string[]
}

const STORE_ITEM_COUNT: number = 4;

export default class ItemsManager extends OBT_UIManager {
    static instance: ItemsManager;
    public rootNode: Node = find("Canvas/GamePlay/GamePlay");

    public itemData: ItemInfo.ItemData;
    // 按道具的群组来分组
    private  _groupMap: ItemInfo.GroupMap = {
        [ItemInfo.Group.NORMAL]: [],
        [ItemInfo.Group.LIMIT]: [],
        [ItemInfo.Group.SPECIAL]: []
    };

    // 会出现在商城的道具id列表
    protected storeItemPool: ItemInfo.StoreItemPool = {
        [ITEM_QUALITY.LV1]: [],
        [ITEM_QUALITY.LV2]: [],
        [ITEM_QUALITY.LV3]: [],
        [ITEM_QUALITY.LV4]: []
    };

    protected chestItem: ItemBasic;

    // 触发刷新的次数
    private _refreshTime: number = 0;
    // 下次刷新的费用
    private _nextRefreshCost: number = 0;

    private _saveStoreCodeList: string[] = [];
    private _storeLockItemCodeList: string[] = [];
    public storeItemList: ItemBasic[] = [];

    // 当前背包道具
    protected backpack: ItemBasic[] = [];

    private _itemPreviewNode: Node;

    // 当前捡起的战利品列表, 不包含普通战利品
    // private _pickUpTrophyList: ItemInfo.TROPHY_TYPE[] = [ItemInfo.TROPHY_TYPE.CORE_UPGRADE];
    private _pickUpTrophyList: ItemInfo.TROPHY_TYPE[] = [];

    public itemCardUIConfigMap: ItemInfo.CardUIConfigMap = ItemCardUIConfigMap;

    protected onLoad(): void {
        if (!ItemsManager.instance) {
            ItemsManager.instance = this
        } else {
            this.destroy();
            return;
        }

        this._initItemData();

        this._itemPreviewNode = this.showPrefab({ prefabPath: "GUI_Prepare/GUI_ItemPreview", parentNode: ProcessManager.instance.uiRootNode });

        OBT.instance.eventCenter.on(GamePlayEvent.GAME_PALY.PICK_UP_TROPHY, this._pickUpTrophy, this);

        OBT.instance.eventCenter.on(GamePlayEvent.GAME_PALY.CORE_UPGRADE, this.coreLevelUp, this);
    }

    // 获取背包道具，返回分组为正常道具的道具列表
    public getBackpack(): ItemBasic[] {
        return this.backpack.filter((item: ItemBasic) => item.props.global === ItemInfo.Global.ITEM);
    }

    public getBackpackCodeList(): string[] {
        let backpack: ItemBasic[] = this.getBackpack();
        let codeList: string[] = [];
        backpack.forEach((item: ItemBasic) => {
            for (let i = 0; i < item.count; i++) {
                codeList.push(item.props.code);
            }
        })
        return codeList;
    }

    // 实时事件触发道具效果
    public onRealTimeEvent(eventName: string, params?: any) {
        this.backpack.forEach((item: ItemBasic) => {
            if (item[eventName] && typeof item[eventName] === "function") {
                item[eventName](params);
            }
        })
    }

    private _initItemData() {
        this.itemData = DBManager.instance.getDBData("Items");

        const { item_def } = this.itemData;

        console.log('道具个数: ', Object.keys(item_def).length);
        let names = [];

        for (let itemCode in item_def) {
            let item: ItemInfo.I_Item = item_def[itemCode];
            this._groupMap[item.group].push(itemCode);
            
            if (item.global === ItemInfo.Global.ITEM) {
                if (item.unlock) {
                    continue;
                }

                let quality: ITEM_QUALITY = item.quality;
                this.storeItemPool[quality].push(itemCode)
            }

            if (itemCode.indexOf("Item") == -1) {
                names.push(item.name);
            }
        }

        console.log('有名道具个数: ', names.length);
        console.log(names);
    }

    /**
     * 激活未开放的道具，使之进入商店列表
     */
    public activeItems(itemIdList: string[]) {
        console.log('激活未开放道具：', itemIdList);
        const { item_def } = this.itemData;
        
        itemIdList.forEach((itemCode: string) => {
            let item: ItemInfo.I_Item = item_def[itemCode];
            console.log(item);
            if (item) {
                let quality: ITEM_QUALITY = item.quality || ITEM_QUALITY.LV1;
                if (this.storeItemPool[quality].indexOf(itemCode) === -1) {
                    if (item.global === ItemInfo.Global.ITEM) {
                        this.storeItemPool[quality].push(itemCode);
                    }
                }
            }
        })
    }

    // 刷新商店时，获取背包里已达上限/唯一的道具列表，以进行忽略操作
    private _getStoreIgnoreList(): string[] {
        let ignoreList: string[] = [];
        this.backpack.forEach((backpackItem: ItemBasic, i: number) => {
            let itemId: string = backpackItem.props.code;
            let item: ItemInfo.I_Item = this.getItemById(itemId);
            switch (item.group) {
                case ItemInfo.Group.SPECIAL: {
                    ignoreList.push(itemId);
                } break;
                case ItemInfo.Group.LIMIT: {
                    item.max = item.max || 1;
                    if (backpackItem.count >= item.max) {
                        ignoreList.push(itemId);
                    }
                } break;
            }
        });

        return ignoreList;
    }

    private _getLockStoreItem(): ItemBasic[] {
        return this.storeItemList.filter(item => item.lock === true);
    }
    private _loadStoreList(n: number = STORE_ITEM_COUNT): Boolean {
        // 筛除已锁定的道具(已锁定的道具，不要出现在开箱的物品列表里，避免唯一道具出现多个的情况)
        let items: ItemBasic[] = this._getLockStoreItem();
        n = n - items.length;
        if (n <= 0) {
            return false;
        }
        let ignoreList = this._getStoreIgnoreList();
        if (items.length) {
            items.forEach((item: ItemBasic) => {
                ignoreList.push(item.props.code)
            });
        }
        for (let i = 0; i < n; i++) {
            let randomItem: ItemInfo.I_Item = this._getRandomItemByStore({ ignoreKeyList: ignoreList });
            if (randomItem) {
                ignoreList.push(randomItem.code);
                let storeItem: ItemInfo.I_Item = copyObject(randomItem);
                let scriptName: string = storeItem.type === ItemInfo.Type.NORMAL ? "Item_Basic" : "Item_" + storeItem.code;
                if (Item_def[scriptName]) {
                    let itemCtx: ItemBasic = new Item_def[scriptName]()
                    itemCtx.init(storeItem);
                    items.push(itemCtx);
                }
            } else {
                console.log("刷新商店时，未找到符合要求的道具");
            }
        }
        this.storeItemList = items;
        console.log(this.storeItemList);
        OBT.instance.eventCenter.emit(GamePlayEvent.STORE.STORE_ITEM_LIST_UPDATE);
        return true;
    }
    public getStoreItemCodeList() {
        return this.storeItemList.map(item => item.props.code);
    }
    public getStoreLockItemCodeList() {
        return this.storeItemList.filter(item => item.lock === true).map(item => item.props.code);
    }

    // 获取一个符合当前阶段的道具，刷新商店用
    private _getRandomItemByStore(options: GetRandomItemConfig = {}): ItemInfo.I_Item {
        let nextWave: number = ProcessManager.instance.waveRole.wave + 1;
        // 物品质量根据当前波次决定，低级物品概率大
        let quality = RateConfigManager.instance.getItemQuality(nextWave);
        let ignoreList = options.ignoreKeyList;

        let item: ItemInfo.I_Item = null;

        // 可选道具列表
        let itemPool: ItemInfo.I_Item[] = this._getItemsList(quality, ignoreList);
        if (itemPool.length) {
            let idx: number = getRandomNumber(0, itemPool.length - 1);
            item = itemPool[idx];
        }

        return item;
    }

    private _getItemsList(quality: ITEM_QUALITY, ignoreKeyList: string[] = []) {
        let pool: ItemInfo.I_Item[] = [];
        for (let id of this.storeItemPool[quality]) {
            // 排除已进入当前商店列表/已达上限的项目
            if (ignoreKeyList.indexOf(id) !== -1) {
                continue;
            }
            pool.push(this.getItemById(id))
        }
        return pool;
    }

    public getItemById(id) {
        return this.itemData.item_def[id];
    }
    public getBackpackItemById(id) {
        return this.backpack.find(item => item.props.code === id);
    }

    // private _getRandomItem(quality: number = ItemInfo.TROPHY_TYPE.CHEST): ItemInfo.I_Item {
    //     let item: ItemInfo.I_Item = null;
    //     switch (quality) {
    //         // TODO: 普通宝箱，大概率获得白色、蓝色道具；小概率获得紫色道具；极小概率获得红色道具(概率也要随着关卡变动)
    //         case ItemInfo.TROPHY_TYPE.CHEST: {
    //             let itemKeysList: string[] = this._getItemsKeyList();
    //             if (itemKeysList.length) {
    //                 let idx: number = getRandomNumber(0, itemKeysList.length - 1);
    //                 let key: string = itemKeysList[idx];
    //                 item = this.itemsData[key];
    //             }
    //         } break;
    //         // 极品宝箱，百分百获得红色道具
    //         case ItemInfo.TROPHY_TYPE.GREAT_CHEST: {

    //         } break;
    //     }
    //     return item;
    // }

    // private _getStoreItems(): string[] {
        // let randomIdxList: number[] = getRandomNumbers(0, this._ableUpdatePropsList.length - 1, 3);
        // let props: string[] = [];
        // for (let i = 0; i < randomIdxList.length; i++) {
        //     let idx: number = randomIdxList[i];
        //     props.push(this._ableUpdatePropsList[idx]);
        // }
        // return props;
    // }

    // 刷新花费, 目前固定为1
    private _setNextRefreshCost() {
        let wave: number = ProcessManager.instance.waveRole.wave;
        let boost: number = 0;
        if (wave <= 4) {
            boost = 1;
        } else {
            boost = Math.round(0.4 * wave);
        }
        this._nextRefreshCost = Math.round(wave * 0.75 + boost * this._refreshTime);

        OBT.instance.eventCenter.emit(GamePlayEvent.STORE.STORE_REF_COST_CHANGE, this._nextRefreshCost);
    }

    // 获取指定道具的富文本属性标签词条
    // public getItemsPanelRichTxt(key: string): string {
    //     if (!key) {
    //         return "";
    //     }
    //     let item: ItemInfo.I_Item = this.getItemById(key);
    //     if (!item) {
    //         return "";
    //     }
    //     let buffList: CHRInfo.Buff[] = item.buff_list;
    //     return this.getItemsPanelRickTxtByBuffList(buffList);
    // }

    // // 获取buff列表对应富文本
    // public getItemsPanelRickTxtByBuffList(buffList: CHRInfo.Buff[]) {
    //     let buffTxt = "";
    //     buffList.forEach((buff, i) => {
    //         buffTxt += CHRManager.instance.propCtx.getBuffTxt(buff);
    //         if (i !== buffList.length - 1) {
    //             buffTxt += "<br/>";
    //         }
    //     });
    //     return buffTxt;
    // }

    // 刷新商店
    public refreshStoreList(autoRefresh?: boolean): boolean {
        // 如果首次刷新, 有存档数据时直接读取存档
        if (this._saveStoreCodeList.length) {
            this.storeItemList = [];
            for (let code of this._saveStoreCodeList) {
                let item: ItemInfo.I_Item = this.getItemById(code);
                let storeItem: ItemInfo.I_Item = copyObject(item);
                let scriptName: string = storeItem.type === ItemInfo.Type.NORMAL ? "Item_Basic" : "Item_" + storeItem.code;
                if (Item_def[scriptName]) {
                    let itemCtx: ItemBasic = new Item_def[scriptName]()
                    itemCtx.init(storeItem);
                    itemCtx.lock = this._storeLockItemCodeList.indexOf(code) !== -1;
                    this.storeItemList.push(itemCtx);
                }
            }
            OBT.instance.eventCenter.emit(GamePlayEvent.STORE.STORE_ITEM_LIST_UPDATE);
            this._saveStoreCodeList = [];
            this._storeLockItemCodeList = [];
            this._setNextRefreshCost();
            return true;
        }

        if (this._getLockStoreItem().length >= STORE_ITEM_COUNT) {
            // console.log('锁定数量上限');
            return false;
        }

        // 是否为系统自动刷新，用于刚进入备战流程
        if (autoRefresh) {
            this._refreshTime = 0;
        } else {
            let nowCurrency: number = CHRManager.instance.currencyCtrl.getCurrency();
            // 金币不够
            if (nowCurrency - this._nextRefreshCost < 0) {
                // console.log('金币不足');
                return false;
            }
            // 这个方法里面做扣金币操作
            CHRManager.instance.currencyCtrl.addCurrency(-this._nextRefreshCost);

            this._refreshTime++;
        }

        // _loadStoreList只做刷新商店
        this._loadStoreList();
        this._setNextRefreshCost();
        return true;
    }

    // 存档加载
    public init(save: SaveDoc) {
        let backpack = save.backpack;
        for (let code of backpack) {
            this.obtainItem(code, false);
        }
        OBT.instance.eventCenter.emit(GamePlayEvent.GAME_PALY.BACKPACK_INIT);

        let storeList = save.store_list;
        this._saveStoreCodeList = storeList;
    }

    // 获得道具
    public obtainItem(id: string, notify: boolean = true) {
        let hasItemInBackpack: boolean = false;
        let backpackItem: ItemBasic;
        for (let bItem of this.backpack) {
            if (bItem.props.code === id) {
                backpackItem = bItem;
                hasItemInBackpack = true;
                // 道具更新, 数量变化
                break;
            }
        }

        if (!hasItemInBackpack) {
            backpackItem = this.getItemCtxById(id);
            this.backpack.push(backpackItem);
            // 道具更新, 新增道具
        }

        let res: boolean = backpackItem.use();
        if (res && backpackItem.props.global === ItemInfo.Global.ITEM && notify) {
            OBT.instance.eventCenter.emit(GamePlayEvent.GAME_PALY.ITEM_CHANGE, { hasItemInBackpack, backpackItem });
        }
    }

    public getItemCtxById(id): ItemBasic {
        let item: ItemInfo.I_Item = this.getItemById(id);
        let scriptName: string = item.type === ItemInfo.Type.NORMAL ? "Item_Basic" : "Item_" + item.code;
        let itemCtx: ItemBasic = new Item_def[scriptName]();
        itemCtx.init(item);
        return itemCtx;
    }

    // 购买道具
    public buyItem(code: string): boolean {
        let storeItemIndex: number = this.storeItemList.findIndex((item: ItemBasic) => item.props.code === code);
        if (storeItemIndex === -1) {
            return false;
        }
        let storeItem: ItemBasic = this.storeItemList[storeItemIndex];
        let price: number = storeItem.real_price;
        let nowCurrency: number = CHRManager.instance.currencyCtrl.getCurrency();
        if (nowCurrency < price) {
            console.log('元件不足');
            return false;
        }

        this.obtainItem(code);
        this.storeItemList.splice(storeItemIndex, 1);
        // 扣除元件
        CHRManager.instance.currencyCtrl.addCurrency(-price);
        return true;
    }

    // 锁定，解锁商店
    public toggleLockStoreItem(id: string) {
        let item: ItemBasic = this.storeItemList.find(item => item.props.code === id);
        if (item) {
            item.lock = !item.lock;
        }
    }

    // 预览道具
    public previewItem(id: string, index: number) {
        let item: ItemInfo.I_Item = this.getItemById(id);
        this._itemPreviewNode.OBT_param2.updateView(item);

        this.showNode(this._itemPreviewNode);
    }

    // 当核心升级时，算作捡起一个升级道具
    protected coreLevelUp() {
        this._pickUpTrophy(ItemInfo.TROPHY_TYPE.CORE_UPGRADE);
    }

    // 捡起道具
    private _pickUpTrophy(trophy: ItemInfo.TROPHY_TYPE) {
        switch (trophy) {
            case ItemInfo.TROPHY_TYPE.CORE:
            case ItemInfo.TROPHY_TYPE.CORE_UPGRADE: {
                this._pickUpTrophyList.unshift(trophy);
                OBT.instance.eventCenter.emit(GamePlayEvent.GUI.UPDATE_TROPHY_ICON);
            } break;
            case ItemInfo.TROPHY_TYPE.CHEST: {
                this._pickUpTrophyList.push(trophy);
                OBT.instance.eventCenter.emit(GamePlayEvent.GUI.UPDATE_TROPHY_ICON);
            } break;
        }
    }
    public getPickUpTrophyList(): ItemInfo.TROPHY_TYPE[] {
        return this._pickUpTrophyList;
    }
    public hasTrophy(): boolean {
        return this._pickUpTrophyList.length > 0;
    }
    public getNextTrophy(): ItemInfo.TROPHY_TYPE {
        return this._pickUpTrophyList[0];
    }
    public expendTrophy() {
        if (this._pickUpTrophyList.length) {
            this._pickUpTrophyList.shift();
            OBT.instance.eventCenter.emit(GamePlayEvent.GUI.UPDATE_TROPHY_ICON);
        }
    }

    // 随机一个符合当前阶段的道具，开箱用
    public loadChestItem() {
        // 筛除已锁定的道具(已锁定的道具，不要出现在开箱的物品列表里，避免唯一道具出现多个的情况)
        let items: ItemBasic[] = this._getLockStoreItem();
        // 物品列表里排除背包里唯一/已达上限的项目
        let ignoreList = this._getStoreIgnoreList();
        if (items.length) {
            items.forEach((item: ItemBasic) => {
                ignoreList.push(item.props.code)
            });
        }
        let wave: number = ProcessManager.instance.waveRole.wave;
        // 物品质量根据当前波次决定，低级物品概率大
        let quality = RateConfigManager.instance.getItemQuality(wave);
        // 普通开箱不会出现极品道具
        if (quality === ITEM_QUALITY.LV4) {
            quality = ITEM_QUALITY.LV3;
        }

        let item: ItemInfo.I_Item = null;

        // 可选道具列表
        let itemPool: ItemInfo.I_Item[] = this._getItemsList(quality, ignoreList);
        if (itemPool.length) {
            let idx: number = getRandomNumber(0, itemPool.length - 1);
            item = itemPool[idx];
        }

        this.chestItem = this.getItemCtxById(item.code);
    }
    public getChestItem(): ItemBasic {
        return this.chestItem;
    }
    public obtainChestItem() {
        if (!this.chestItem) {
            return;
        }
        this.obtainItem(this.chestItem.props.code);
        this.chestItem = null;
        this.expendTrophy();
        OBT.instance.eventCenter.emit(GamePlayEvent.GAME_PALY.CHEST_OPEN_FINISH);
    }
    public recoverChestItem() {
        if (!this.chestItem) {
            return;
        }
        CHRManager.instance.currencyCtrl.addCurrency(this.chestItem.recover_price);
        this.chestItem = null;
        this.expendTrophy();
        OBT.instance.eventCenter.emit(GamePlayEvent.GAME_PALY.CHEST_OPEN_FINISH);
    }

    protected onDestroy(): void {
        console.log('销毁道具管理ing')

        OBT.instance.eventCenter.off(GamePlayEvent.GAME_PALY.PICK_UP_TROPHY, this._pickUpTrophy, this);
        OBT.instance.eventCenter.off(GamePlayEvent.GAME_PALY.CORE_UPGRADE, this.coreLevelUp, this);
        ItemsManager.instance = null;
    }
}
