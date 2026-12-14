/**
 * 游戏中，界面UI控制
 */

import { _decorator, EventTouch, Label, Node, Sprite, SpriteFrame, UITransform } from 'cc';
import OBT_Component from '../../OBT_Component';
import OBT from '../../OBT';
import CHRManager from '../../CManager/CHRManager';
import { GAME_NODE, GamePlayEvent, ITEM_QUALITY, ItemInfo, WarCoreInfo } from '../../Common/Namespace';
import ProcessManager from '../../CManager/ProcessManager';
import ItemsManager from '../../CManager/ItemsManager';
import GUI_GamePlayManager from '../../CManager/GUI_GamePlayManager';
import WarCoreManager from '../../CManager/WarCoreManager';
import { GUI_PropWrap } from './GUI_PropWrap';
import ItemBase from './Items/ItemBase';
import ItemWarCore from './Items/Items/ItemWarCore';
import GUI_PopupManager from '../../CManager/GUI_PopupManager';
import GUI_TooltipsManager from '../../CManager/GUI_TooltipsManager';
import Item_WarCore from './Items/WarCore/Item_WarCore';
import ItemBasic from './Items/ItemBasic';
import { ItemsWrap } from './GUI_Prepare/ItemsWrap';
import { CoreWrap } from './GUI_Prepare/CoreWrap';
import OBT_AudioManager from '../../Manager/OBT_AudioManager';
const { ccclass, property } = _decorator;

@ccclass('GUI_Prepare')
export class GUI_Prepare extends OBT_Component {
    protected onLoad(): void {
        this.view("SidePropBtn").on(Node.EventType.TOUCH_END, this.showPropGUI, this);

        // 道具栏控制
        this.view("PrepareWrap/InfoWrap/ItemsWrap").addComponent(ItemsWrap);
        this.view("PrepareWrap/InfoWrap/CoreWrap").addComponent(CoreWrap);

        OBT.instance.eventCenter.on(GamePlayEvent.CURRENCY.CURRENCY_CHANGE, this._updateCurrency, this);

        OBT.instance.eventCenter.on(GamePlayEvent.GAME_PALY.PREPARE_TIME_INIT, this._prepareInit, this);
        OBT.instance.eventCenter.on(GamePlayEvent.GAME_PALY.PREPARE_TIME_REDUCE, this._updateCountdownView, this);
        OBT.instance.eventCenter.on(GamePlayEvent.GAME_PALY.PREPARE_TIMEOUT, this._prepareTimeout, this);

        OBT.instance.eventCenter.on(GamePlayEvent.STORE.STORE_ITEM_LIST_UPDATE, this._updateStoreItemCard, this);
        OBT.instance.eventCenter.on(GamePlayEvent.STORE.STORE_REF_COST_CHANGE, this._updateRefCost, this);

        // OBT.instance.eventCenter.on(GamePlayEvent.GAME_PALY.ITEM_CHANGE, this._updateItemList, this);

        this.view("OperBtns/RefreshBtn").on(Node.EventType.TOUCH_END, this._refreshStore, this);

        // OBT.instance.eventCenter.on(GamePlayEvent.GAME_PALY.BACKPACK_INIT, this._loadItemList, this);

        this.view("OperBtns/NextWave").on(Node.EventType.TOUCH_END, this._nextWave, this);
    }

    start() {
    }

    protected showPropGUI() {
        OBT_AudioManager.instance.playAudio("click");
        GUI_PopupManager.instance.showPropBoardPopup();
    }

    private _updateCurrency() {
        this.view("Currency/Val").getComponent(Label).string = `${CHRManager.instance.currencyCtrl.getCurrency()}`;
    }

    private _updateStoreItemCard() {
        const cardSlotList: Node[] = this.view("PrepareWrap/StoreWrap/CardWrap").children;
        cardSlotList.forEach((node: Node) => {
            node.removeAllChildren();
        });
        const storeItemList: ItemBasic[] = ItemsManager.instance.storeItemList;
        storeItemList.forEach((item, i) => {
            const storeItemCard: Node = OBT.instance.uiManager.loadPrefab({ prefabPath: "GUI_Prepare/StoreItem" });
            storeItemCard.OBT_param1 = item;
            OBT.instance.uiManager.mountNode({ node: storeItemCard, parentNode: cardSlotList[i] });
        });
    }

    private _updateRefCost(cost: number) {
        this.view("OperBtns/RefreshBtn/Container/Cost").getComponent(Label).string = `${cost}`;
    }

    private _prepareInit(duration) {
        this._updateCurrency();
        this._updateCountdownView(duration);
        this.view("PrepareWrap/InfoWrap/CoreWrap").getComponent(CoreWrap).init();
        this.view("Header/TitleWrap/Val").getComponent(Label).string = `${ProcessManager.instance.waveRole.wave + 1}`;
    }
    private _updateCountdownView(duration) {
        this.view("Countdown").getComponent(Label).string = duration;
    }

    private _prepareTimeout() {
        OBT.instance.eventCenter.emit(GamePlayEvent.GAME_PALY.PREPARE_FINISH);
    }

    private _refreshStore() {
        let res: boolean = ItemsManager.instance.refreshStoreList();
        if (res) {
            OBT_AudioManager.instance.playAudio("refresh");
        } else {
            OBT_AudioManager.instance.playAudio("unable");
        }
    }

    // 下一波
    private _nextWave() {
        OBT_AudioManager.instance.playAudio("click");
        OBT.instance.eventCenter.emit(GamePlayEvent.GAME_PALY.PREPARE_FINISH);
    }

    protected onDestroy(): void {
    }

    update(deltaTime: number) {

    }
}


