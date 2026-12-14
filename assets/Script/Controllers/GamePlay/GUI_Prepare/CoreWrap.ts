import { _decorator, Color, Component, EventTouch, Node, Sprite, SpriteFrame, UITransform } from 'cc';
import OBT_Component from '../../../OBT_Component';
import ItemBasic from '../Items/ItemBasic';
import ItemsManager from '../../../CManager/ItemsManager';
import OBT from '../../../OBT';
import { GamePlayEvent, ITEM_QUALITY, ItemCardUIConfigMap, ItemInfo } from '../../../Common/Namespace';
import Item_WarCore from '../Items/WarCore/Item_WarCore';
import WarCoreManager from '../../../CManager/WarCoreManager';
import GUI_TooltipsManager from '../../../CManager/GUI_TooltipsManager';
import OBT_AudioManager from '../../../Manager/OBT_AudioManager';
const { ccclass, property } = _decorator;

/**
 * 核心栏控制脚本
 */

@ccclass('CoreWrap')
export class CoreWrap extends OBT_Component {
    private _coreExpBarWidth: number = 0;

    start() {

    }

    protected onLoad(): void {
        OBT.instance.eventCenter.on(GamePlayEvent.GAME_PALY.ATK_CORE_CHANGE, this.updateAtkWarCoreIcon, this);
        this.bindWarCoreTouchEvent();

        this._coreExpBarWidth = this.view("Wrap/WarCoreSlot/SlotWrap/EXPWrap/BG").getComponent(UITransform).width;
    }

    public init() {
        this.updateAtkWarCoreIcon();
        this.updateWarCoreUpgradeIcon();
        this.updateCoreExpBar();
    }

    // 核心区主核心图标
    protected updateAtkWarCoreIcon() {
        const warCore: Item_WarCore = WarCoreManager.instance.iWarCore;
        let assets: SpriteFrame = warCore.getAssets() || null;
        let quality: ITEM_QUALITY = warCore.props.quality || ITEM_QUALITY.LV1;
        this.view("Wrap/WarCoreSlot/SlotWrap/Pic").getComponent(Sprite).spriteFrame = assets;

        let uiConfg: ItemInfo.CardUIConfig = ItemsManager.instance.itemCardUIConfigMap[quality];
        // let borderAssets: SpriteFrame = OBT.instance.resourceManager.getSpriteFrameAssets(`Border/${uiConfg.border}`);
        this.view("Wrap/WarCoreSlot/Border").getComponent(Sprite).color = uiConfg.borderColor;
        // this.view("Wrap/WarCoreSlot/BG").getComponent(Sprite).color = uiConfg.background;

        // const warCore: WarCoreInfo.AtkWarCoreAttr = WarCoreManager.instance.atkWarCore;
        // let assets: SpriteFrame = OBT.instance.resourceManager.getSpriteFrameAssets(`WarCore/${warCore.icon_ui}`);
        // this.view("Wrap/WarCoreSlot/Pic").getComponent(Sprite).spriteFrame = assets;
    }
    // 核心区升级包图标
    protected updateWarCoreUpgradeIcon() {
        // TODO: 2026.1.3
        const slotList: Node[] = this.view("Wrap/UpgradeWrap").children;
        slotList.forEach((slotNode: Node, i: number) => {
            let packId: string = WarCoreManager.instance.upgradeSlot[i];
            let assets: SpriteFrame;
            let iconColor: Color = new Color(232, 232, 230);
            if (packId) {
                let packInfo: ItemBasic = WarCoreManager.instance.getUpgradePackInfo(packId);
                let icon = packInfo.props.ico;
                assets = OBT.instance.resourceManager.getSpriteFrameAssets(`Item/${icon}`);
                let quality: ITEM_QUALITY = packInfo.props.quality || ITEM_QUALITY.LV1;
                let uiConfg: ItemInfo.CardUIConfig = ItemsManager.instance.itemCardUIConfigMap[quality];
                // let borderAssets: SpriteFrame = OBT.instance.resourceManager.getSpriteFrameAssets(`Border/${uiConfg.border}`);
                // slotNode.children[0].getComponent(Sprite).color = uiConfg.background;
                slotNode.children[1].getComponent(Sprite).color = uiConfg.borderColor;
            } else {
                assets = OBT.instance.resourceManager.getSpriteFrameAssets(`GamePlay/lock-ico`);
                iconColor = new Color(138, 141, 148);
            }
            slotNode.OBT_param1 = packId;
            slotNode.OBT_param2 = i;
            slotNode.children[2].getComponent(Sprite).spriteFrame = assets;
            slotNode.children[2].getComponent(Sprite).color = iconColor;
        })
    }
    protected bindWarCoreTouchEvent() {
        this.view("Wrap/WarCoreSlot").on(Node.EventType.TOUCH_END, this._showAtkCorePreview, this);

        const slotList: Node[] = this.view("Wrap/UpgradeWrap").children;
        for (let slotNode of slotList) {
            slotNode.on(Node.EventType.TOUCH_END, this.warCoreUpgradeIconTouch, this);
        }
    }

    private _showAtkCorePreview() {
        // OBT.instance.eventCenter.emit(GamePlayEvent.GUI.SHOW_PREVIEW_WAR_CORE_UI);
        OBT_AudioManager.instance.playAudio("click");
        GUI_TooltipsManager.instance.showAtkCoreTooltips({ node: this.view("Wrap/WarCoreSlot") });
    }
    private warCoreUpgradeIconTouch(e: EventTouch) {
        const targetNode: Node = e.currentTarget;
        // e.currentTarget.OBT_param2 idx
        // TODO: 展示升级包卡片
        let packId: string = targetNode.OBT_param1;
        if (!packId) return;
        OBT_AudioManager.instance.playAudio("click");
        WarCoreManager.instance.previewUpgradePack(packId);
        GUI_TooltipsManager.instance.showUpgradePackTooltips({ node: this.view("Wrap/UpgradeWrap") });
        // OBT.instance.eventCenter.emit(GamePlayEvent.GUI.SHOW_PREVIEW_UPGRADE_PACK_UI);
    }

    // 核心经验进度
    protected updateCoreExpBar() {
        let { expCurrent, expTotal } = WarCoreManager.instance;
        expCurrent = Math.floor(expCurrent);
        let expBarWidth: number = Math.floor(this._coreExpBarWidth * expCurrent / expTotal);

        this.view("Wrap/WarCoreSlot/SlotWrap/EXPWrap/EXPProg").getComponent(UITransform).width = expBarWidth;

        // 核心经验进度颜色, 对应当前核心的品质颜色
        let warCoreLevel: number = WarCoreManager.instance.iWarCore.props.quality;
        let uiConfg: ItemInfo.CardUIConfig = ItemCardUIConfigMap[warCoreLevel];
        this.view("Wrap/WarCoreSlot/SlotWrap/EXPWrap/EXPProg").getComponent(Sprite).color = uiConfg.borderColor;
    }

    update(deltaTime: number) {
        
    }
}


