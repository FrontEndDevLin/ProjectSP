/**
 * 游戏胜利或失败结算，界面UI控制
 */

import { _decorator, Label, Node } from 'cc';
import OBT_Component from '../../OBT_Component';
import ProcessManager from '../../CManager/ProcessManager';
import { GUI_Prop } from './GUI_Prop';
import { CoreWrap } from './GUI_Prepare/CoreWrap';
import { ItemsWrap } from './GUI_Prepare/ItemsWrap';
import { GAME_NODE } from '../../Common/Namespace';
const { ccclass, property } = _decorator;

@ccclass('GUI_Settle')
export class GUI_Settle extends OBT_Component {
    protected onLoad(): void {
        this.view("Wrap/GUI_Prop").addComponent(GUI_Prop);
        this.view("Wrap/GUI_Prop").getComponent(GUI_Prop).initCHRAttrCard();

        if (ProcessManager.instance.gameNode === GAME_NODE.GAME_OVER) {
            this.view("Title/MainTitle").getComponent(Label).string = "战 败";
        } else if (ProcessManager.instance.gameNode === GAME_NODE.VICTORY) {
            this.view("Title/MainTitle").getComponent(Label).string = "胜 利";
        } else {
            return;
        }

        this.view("Title/Info").getComponent(Label).string = `第${ProcessManager.instance.waveRole.wave}波`;

        this.view("Wrap/InfoWrap/CoreWrap").addComponent(CoreWrap).init();
        this.view("Wrap/InfoWrap/ItemsWrap").addComponent(ItemsWrap).loadItemList();

        this.view("RestartBtn").on(Node.EventType.TOUCH_END, this._restartGame, this);
    }

    start() {
    }

    private _restartGame() {
        ProcessManager.instance.restartGame();
    }

    update(deltaTime: number) {
        
    }
}


