import { find, Node } from "cc";
import OBT_UIManager from "../Manager/OBT_UIManager";
import OBT from "../OBT";
import { GamePlayEvent } from "../Common/Namespace";
import ProcessManager from "./ProcessManager";
import { GUI_GamePlay } from "../Controllers/GamePlay/GUI_GamePlay";
import { GUI_Pause } from "../Controllers/GamePlay/GUI_Pause";
export default class GUI_GamePlayManager extends OBT_UIManager {
    static instance: GUI_GamePlayManager;

    private _GUIGamePlayNode: Node;
    // 备战界面
    private _GUIPrepareNode: Node;
    // 背包外壳
    // private _backPackWrap: Node;
    // 游戏胜利或失败结算界面
    private _GUISettleRootNode: Node;
    private _GUISettleNode: Node;

    // 暂停界面
    private _GUIPauseNode: Node;

    protected onLoad(): void {
        if (!GUI_GamePlayManager.instance) {
            GUI_GamePlayManager.instance = this
        } else {
            this.destroy();
            return;
        }
    }

    public initGamePlayGUI() {
        if (this._GUIGamePlayNode) {
            return;
        }
        this._GUIGamePlayNode = this.showPrefab({ prefabPath: "GUI_GamePlay", parentNode: ProcessManager.instance.uiRootNode });
        // this._GUIGamePlayNode = this.loadPrefab({ prefabPath: "GUI_GamePlay" });
    }
    public initPrepareGUI() {
        if (this._GUIPrepareNode) {
            return;
        }
        this._GUIPrepareNode = this.showPrefab({ prefabPath: "GUI_Prepare", parentNode: ProcessManager.instance.uiRootNode });
    }
    public initSettleRootNode() {
        if (this._GUISettleRootNode) {
            return;
        }
        this._GUISettleRootNode = new Node("GUI_SettleRootNode");
        ProcessManager.instance.uiRootNode.addChild(this._GUISettleRootNode);
    }
    public initGameOverGUI() {
        this._GUISettleNode = this.showPrefab({ prefabPath: "GUI_Settle", parentNode: this._GUISettleRootNode });
    }
    public removeGameOverGUI() {
        if (!this._GUISettleNode) {
            return;
        }
        this._GUISettleNode.removeFromParent();
        this._GUISettleNode = null;
    }

    public showGamePlayGUI() {
        this.showNode(this._GUIGamePlayNode);
        // this.mountNode({ node: this._GUIGamePlayNode, parentNode: ProcessManager.instance.uiRootNode });
    }
    public hideGamePlayGUI() {
        this._GUIGamePlayNode.getComponent(GUI_GamePlay).resetGamePlayView();
        this.hideNode(this._GUIGamePlayNode);
    }

    public showLevelUpGUI() {
        this._GUIGamePlayNode.getComponent(GUI_GamePlay).showLevelUpView();
    }

    public showChestOpenGUI() {
        this._GUIGamePlayNode.getComponent(GUI_GamePlay).showChestOpenView();
    }

    public showPrepareGUI() {
        this.showNode(this._GUIPrepareNode);
    }
    public hidePrepareGUI() {
        this.hideNode(this._GUIPrepareNode);
    }

    public showSettleGUI() {
        this.initGameOverGUI();
        this.showNode(this._GUISettleNode);
    }

    public showCoreSelectGUI() {
        this._GUIGamePlayNode.getComponent(GUI_GamePlay).showCoreSelectView();
    }

    public showCoreUpgradeGUI() {
        this._GUIGamePlayNode.getComponent(GUI_GamePlay).showCoreUpgradeView();
    }

    public initPauseGUI() {
        if (this._GUIPauseNode) {
            return;
        }
        this._GUIPauseNode = this.showPrefab({ prefabPath: "GUI_Pause", parentNode: ProcessManager.instance.uiRootNode });
    }
    public showPauseGUI() {
        this.showNode(this._GUIPauseNode);
        this._GUIPauseNode.getComponent(GUI_Pause).doUpdate();
    }
    public hidePauseGUI() {
        this.hideNode(this._GUIPauseNode);
    }

    // public setBackpackWrapNode(node: Node) {
    //     this._backPackWrap = node;
    // }
    // public getBackpackWrapNode() {
    //     return this._backPackWrap;
    // }

    protected onDestroy(): void {
        this._GUIGamePlayNode = null;
        this._GUIPrepareNode = null;
        this._GUISettleRootNode = null;
        this._GUISettleNode = null;
        GUI_GamePlayManager.instance = null;
    }
}
