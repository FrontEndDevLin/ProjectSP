import { _decorator, Component, EventTouch, Node, sys } from 'cc';
import OBT from '../../OBT';
import { MODULE_TYPE } from '../../Manager/OBT_ModuleManager';
import OBT_Component from '../../OBT_Component';
import SaveCtrl from '../../CManager/Class/SaveCtrl';
import OBT_AudioManager from '../../Manager/OBT_AudioManager';
// import CHRManager from '../../CManager/CHRManager';
const { ccclass, property } = _decorator;

@ccclass('GUI_StartMenu')
export class GUI_StartMenu extends OBT_Component {
    public saveCtrl: SaveCtrl;

    start() {
        this.saveCtrl = new SaveCtrl();
        if (this.saveCtrl.hasSave()) {
            this.view("BtnList/ContinueGameBtn").active = true;
        }

        this.view("BtnList/StartGameBtn").on(Node.EventType.TOUCH_START, this._touchFn1);
        this.view("BtnList/ContinueGameBtn").on(Node.EventType.TOUCH_START, this._touchFn2);
    }

    private _touchFn1(event: EventTouch) {
        sys.localStorage.setItem("isNewGame", "1");
        OBT_AudioManager.instance.playAudio("click");
        // 切换场景进入游戏界面
        OBT.instance.moduleManager.enterModule(MODULE_TYPE.GAME_PLAY);
    }

    private _touchFn2(event: EventTouch) {
        sys.localStorage.setItem("isNewGame", "0");
        OBT_AudioManager.instance.playAudio("click");
        OBT.instance.moduleManager.enterModule(MODULE_TYPE.GAME_PLAY);
    }

    protected onDestroy(): void {
        // this.view("BtnList/StartGameBtn").off(Node.EventType.TOUCH_START, this._touchFn1);
        // this.view("BtnList/ContinueGameBtn").off(Node.EventType.TOUCH_START, this._touchFn2);
    }

    update(deltaTime: number) {
        
    }
}

