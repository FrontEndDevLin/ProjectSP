import { _decorator, Color, Component, EventTouch, Label, Node, Sprite } from 'cc';
import OBT_Component from '../../OBT_Component';
import { CHRInfo, GamePlayEvent } from '../../Common/Namespace';
import CHRManager from '../../CManager/CHRManager';
import OBT from '../../OBT';
import OBT_AudioManager from '../../Manager/OBT_AudioManager';
const { ccclass, property } = _decorator;

@ccclass('GUI_Prop')
export class GUI_Prop extends OBT_Component {
    private _activeAttrTab: number = 0;
    private _init: boolean = false;

    protected onLoad(): void {
        let tabNodeList: Node[] = this.view("GUI_PropWrap/Tabs").children;
        tabNodeList.forEach((tabNode: Node, i: number) => {
            tabNode.on(Node.EventType.TOUCH_END, (e: EventTouch) => { this._touchAttrTab(i) });
        });

        OBT.instance.eventCenter.on(GamePlayEvent.GAME_PALY.PROP_INIT, this.initCHRAttrCard, this);

        // this.view("Mask").on(Node.EventType.TOUCH_END, this._touchMask, this);

        this.view("GUI_PropWrap").on(Node.EventType.TOUCH_END, this._touchContainer, this);
    }

    start() {
    }

    private _touchAttrTab(i: number) {
        if (this._activeAttrTab === i) {
            return;
        }
        OBT_AudioManager.instance.playAudio("click");
        let tabNodeList: Node[] = this.view("GUI_PropWrap/Tabs").children;

        tabNodeList[this._activeAttrTab].children[0].getComponent(Sprite).color = new Color(26, 27, 32, 0);
        tabNodeList[this._activeAttrTab].children[1].getComponent(Label).color = new Color(138, 141, 148);
        tabNodeList[this._activeAttrTab].children[2].active = false;
        tabNodeList[i].children[0].getComponent(Sprite).color = new Color(34, 37, 44);
        tabNodeList[i].children[1].getComponent(Label).color = new Color(232, 232, 230);
        tabNodeList[i].children[2].active = true;

        this._activeAttrTab = i;

        let rootPath: string = "GUI_PropWrap/Board/"
        let hidePath: string = "";
        let showPath: string = "";
        if (this._activeAttrTab === 0) {
            hidePath = `${rootPath}SubBoardWrap`;
            showPath = `${rootPath}MainBoardWrap`;
        } else {
            hidePath = `${rootPath}/MainBoardWrap`;
            showPath = `${rootPath}SubBoardWrap`;
        }
        this.hideNodeByPath(hidePath);
        this.showNodeByPath(showPath);
    }

    public initCHRAttrCard() {
        if (this._init) {
            return;
        }

        this.hideNodeByPath("GUI_PropWrap/Board/SubBoardWrap");

        const groupPropsList: CHRInfo.Prop[][] = [CHRManager.instance.propCtx.getMainPropsList(), CHRManager.instance.propCtx.getSubPropsList()];
        groupPropsList.forEach((propsList: CHRInfo.Prop[], groupIdx: number) => {
            let parentNodePath: string = "GUI_PropWrap/Board/MainBoardWrap";
            if (groupIdx === 1) {
                parentNodePath = "GUI_PropWrap/Board/SubBoardWrap";
            }
            propsList.forEach((prop: CHRInfo.Prop, i: number) => {
                const propNode: Node = OBT.instance.uiManager.loadPrefab({ prefabPath: "GUI_Prop/CHRAttrItem" });
                propNode.OBT_param1 = prop;
                propNode.OBT_param2 = {
                    index: i
                };
                OBT.instance.uiManager.mountNode({ node: propNode, parentNode: this.view(parentNodePath) });
            })
        })

        this._init = true;
    }

    private _touchContainer(e: EventTouch) {
    }

    protected onDestroy(): void {
        OBT.instance.eventCenter.off(GamePlayEvent.GAME_PALY.PROP_INIT, this.initCHRAttrCard, this);
    }

    update(deltaTime: number) {
        
    }
}


