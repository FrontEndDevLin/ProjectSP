/**
 * 游戏暂停界面UI控制
 */

import { _decorator, Label, Node } from 'cc';
import OBT_Component from '../../OBT_Component';
import ProcessManager from '../../CManager/ProcessManager';
import { GUI_Prop } from './GUI_Prop';
import { CoreWrap } from './GUI_Prepare/CoreWrap';
import { ItemsWrap } from './GUI_Prepare/ItemsWrap';
import OBT from '../../OBT';
import GUI_PopupManager from '../../CManager/GUI_PopupManager';
const { ccclass, property } = _decorator;

@ccclass('GUI_Pause')
export class GUI_Pause extends OBT_Component {
    protected onLoad(): void {
        this.view("Wrap/GUI_Prop").addComponent(GUI_Prop);
        this.view("Wrap/InfoWrap/CoreWrap").addComponent(CoreWrap);
        this.view("Wrap/InfoWrap/ItemsWrap").addComponent(ItemsWrap);
        this.view("SideBtnList/ResumeBtn").on(Node.EventType.TOUCH_END, this._resumeGame, this);
        this.view("SideBtnList/ReturnMenuBtn").on(Node.EventType.TOUCH_END, this._returnMenu, this);
    }

    start() {
    }

    public doUpdate() {
        this.view("Title/Info").getComponent(Label).string = `第${ProcessManager.instance.waveRole.wave}波`;
        this.view("Wrap/InfoWrap/CoreWrap").getComponent(CoreWrap).init();
    }

    // 继续游戏
    private _resumeGame() {
        ProcessManager.instance.resumeGame();
    }

    // 重新开始游戏
    // private _restartGame() {
    //     // ProcessManager.instance.resumeGame();
    //     // TODO: 这里的重开有问题
    //     // ProcessManager.instance.restartGame();
    // }

    // 返回主菜单
    private _returnMenu() {
        // 点击时二次确认
        GUI_PopupManager.instance.showConfirmDialog("确认返回主菜单？", () => {
            ProcessManager.instance.resumeGame();
            ProcessManager.instance.returnMenu();
        }, this);
    }

    // 进入设置
    private _toSetting() {
        // ProcessManager.instance.toSetting();
    }

    update(deltaTime: number) {
        
    }
}


