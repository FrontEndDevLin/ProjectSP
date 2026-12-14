import { _decorator, Node, RichText } from 'cc';
import OBT_Component from '../../../OBT_Component';
import GUI_PopupManager from '../../../CManager/GUI_PopupManager';
const { ccclass, property } = _decorator;

@ccclass('Confirm_Popup')
export class Confirm_Popup extends OBT_Component {
    private _onConfirm: Function;
    private _context: any;
    private isInit: boolean = false;

    protected onLoad(): void {
        if (!this.isInit) {
            this.view("Container/Bottom/Right/ConfirmBtn").on(Node.EventType.TOUCH_END, this.onConfirm, this);
            this.view("Container/Bottom/Left/CancelBtn").on(Node.EventType.TOUCH_END, this.onCancel, this);
            this.isInit = true;
        }
    }

    public setDialogInfo(message: string, onConfirm: Function, context?: any) {
        this.view("Container/Content/Text").getComponent(RichText).string = message;
        this._onConfirm = onConfirm;
        this._context = context;
    }

    protected onConfirm() {
        if (this._onConfirm) {
            GUI_PopupManager.instance.closeConfirmDialog();
            this._onConfirm.call(this._context);
        }
    }
    protected onCancel() {
        GUI_PopupManager.instance.closeConfirmDialog();
        this._onConfirm = null;
        this._context = null;
    }

    protected onDestroy(): void {
        this._onConfirm = null;
        this._context = null;
        this.view("Container/Bottom/Right/ConfirmBtn").off(Node.EventType.TOUCH_END, this.onConfirm, this);
        this.view("Container/Bottom/Left/CancelBtn").off(Node.EventType.TOUCH_END, this.onCancel, this);
    }

    update(deltaTime: number) {
        
    }
}


