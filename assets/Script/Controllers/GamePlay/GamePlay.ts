import { _decorator, Component, find, Node, sys } from 'cc';
import OBT_Component from '../../OBT_Component';
import ProcessManager from '../../CManager/ProcessManager';
const { ccclass, property } = _decorator;

@ccclass('GamePlay')
export class GamePlay extends OBT_Component {
    start() {
        let isNewGame = sys.localStorage.getItem("isNewGame") === "1";
        ProcessManager.instance.startGame(isNewGame);
    }

    update(deltaTime: number) {
        
    }
}


