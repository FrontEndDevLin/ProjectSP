import { BaseCtrl } from "./BaseCtrl";
import { SaveDoc } from '../../Common/Namespace';
import DBManager from "../DBManager";
import CHRManager from "../CHRManager";
import ItemsManager from "../ItemsManager";
import WarCoreManager from "../WarCoreManager";
import { sys } from "cc";

/**
 * 存档管理
 * 
 * 一切以加载存档为先
 * 存档加载完毕后，所有需要数据的类都引用该存档，修改时即可同步修改存档
 */
export default class SaveCtrl extends BaseCtrl {
    static instance: SaveCtrl = null;
    public isOldDoc: boolean = false;

    // 存储数据
    public save: SaveDoc;
    public isNewGame: boolean;

    constructor() {
        super();
        if (!SaveCtrl.instance) {
            SaveCtrl.instance = this;
        } else {
            return SaveCtrl.instance;
        }
    }

    public initSave(isNewGame: boolean) {
        let dbData: SaveDoc;
        if (isNewGame) {
            dbData = DBManager.instance.getDBData("InitSave");
            this.isNewGame = true;
        } else {
            try {
                dbData = JSON.parse(sys.localStorage.getItem("Save"));
                this.isNewGame = false;
            } catch (error) {
                dbData = DBManager.instance.getDBData("InitSave");
                this.isNewGame = true;
            }
        }
        this.save = dbData;
    }

    /**
     * 检查是否有存档
     * 后续检测存档版本号是否兼容, 不兼容则不用存档只能开始新游戏
     */
    public hasSave() {
        return sys.localStorage.getItem("Save") != null;
    }

    public saveGame() {
        // 保存角色属性、背包、核心、商店列表、当前波次
        this.save.chr_prop = CHRManager.instance.propCtx.getPropsData();
        this.save.backpack = ItemsManager.instance.getBackpackCodeList();
        this.save.chr_slot.atk_core = WarCoreManager.instance.iWarCore.props.code;
        this.save.chr_slot.upgrade_slot = WarCoreManager.instance.getUpgradeSlot();
        this.save.chr_slot.core_level = WarCoreManager.instance.iWarCore.props.quality;
        this.save.chr_slot.core_exp = WarCoreManager.instance.expCurrent;
        this.save.chr_slot.currency = CHRManager.instance.currencyCtrl.getCurrency();
        this.save.chr_slot.storage = CHRManager.instance.currencyCtrl.getStorage();
        this.save.store_list = ItemsManager.instance.getStoreItemCodeList();
        this.save.store_lock_list = ItemsManager.instance.getStoreLockItemCodeList();

        sys.localStorage.setItem("Save", JSON.stringify(this.save));
    }

    public removeStorageSave() {
        sys.localStorage.removeItem("Save");
    }

    public initCHRSave() {

    }

    public onDestory(): void {
        super.onDestory();
        this.save = null;
        SaveCtrl.instance = null;
    }
}

export const getSaveCtrl = () => {
    return SaveCtrl.instance
}
