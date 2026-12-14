import { _decorator, Color, Component, Label, Node, RichText, Sprite } from 'cc';
import OBT_Component from '../../../OBT_Component';
import { CHRInfo, GAME_NODE, GamePlayEvent, ItemInfo } from '../../../Common/Namespace';
import CHRManager from '../../../CManager/CHRManager';
import ProcessManager from '../../../CManager/ProcessManager';
import OBT from '../../../OBT';
import ItemsManager from '../../../CManager/ItemsManager';
import ItemBase from '../Items/ItemBase';
import ItemBasic from '../Items/ItemBasic';
import OBT_AudioManager from '../../../Manager/OBT_AudioManager';
const { ccclass, property } = _decorator;

@ccclass('StoreItem')
export class StoreItem extends OBT_Component {
    private _item: ItemBasic;

    protected onLoad(): void {
        const item: ItemBasic = this.node.OBT_param1;

        this._item = item;
        this.view("ItemCard").OBT_param1 = item;
        this.view("ItemCard").addComponent("ItemCard");
        this.view("ItemCard/Container/OperBar/BuyBtn/Price/Cost").getComponent(Label).string = `${item.real_price}`;

        this.view("ItemCard/Container/OperBar/BuyBtn").once(Node.EventType.TOUCH_END, this._buyItem, this);

        // 244,164,96锁定颜色
        this.view("ItemCard/Container/OperBar/LockBtn").on(Node.EventType.TOUCH_END, this._toggleLock, this);

        this._changeLockBtn();
    }

    start() {

    }

    private _buyItem() {
        let buyRes: boolean = ItemsManager.instance.buyItem(this._item.props.code);
        if (buyRes) {
            this.hideNodeByPath();
            OBT_AudioManager.instance.playAudio("buy");
        } else {
            OBT_AudioManager.instance.playAudio("unable");
        }
    }

    private _toggleLock() {
        OBT_AudioManager.instance.playAudio("lock");
        ItemsManager.instance.toggleLockStoreItem(this._item.props.code);
        this._changeLockBtn();
    }

    private _changeLockBtn() {
        let bgColor = new Color(51, 55, 63);
        let iconColor = new Color(232, 232, 230);
        if (this._item.lock) {
            bgColor = new Color(232, 232, 230);
            iconColor = new Color(51, 55, 63);
        }
        this.view("ItemCard/Container/OperBar/LockBtn").getComponent(Sprite).color = bgColor;
        this.view("ItemCard/Container/OperBar/LockBtn/Sprite").getComponent(Sprite).color = iconColor;
    }

    protected onDestroy(): void {
        this.node.off(Node.EventType.TOUCH_END, this._buyItem, this);
    }

    update(deltaTime: number) {
        
    }
}


