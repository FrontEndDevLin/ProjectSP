import { _decorator, Component, Label, Node, RichText, Sprite, SpriteFrame } from 'cc';
import OBT_Component from '../../../OBT_Component';
import { CHRInfo, GAME_NODE, GamePlayEvent, ITEM_QUALITY, ItemCardUIConfigMap, ItemInfo } from '../../../Common/Namespace';
import CHRManager from '../../../CManager/CHRManager';
import ProcessManager from '../../../CManager/ProcessManager';
import OBT from '../../../OBT';
import { getSuccessRichTxt } from '../../../Common/utils';
import OBT_AudioManager from '../../../Manager/OBT_AudioManager';
const { ccclass, property } = _decorator;

@ccclass('LevelUpCard')
export class LevelUpCard extends OBT_Component {
    private _props: CHRInfo.upgradeProp;

    protected onLoad(): void {
        this.node.OBT_param2 = {
            autoTouch: this._touchCard.bind(this)
        }

        const props: CHRInfo.upgradeProp = this.node.OBT_param1;
        this._props = props;

        let quality: ITEM_QUALITY = props.quality;
        let uiConfg: ItemInfo.CardUIConfig = ItemCardUIConfigMap[quality];
        // let borderAssets: SpriteFrame = OBT.instance.resourceManager.getSpriteFrameAssets(`Border/${uiConfg.border}`);
        // this.view("Border").getComponent(Sprite).spriteFrame = borderAssets;
        // this.view("Background").getComponent(Sprite).color = uiConfg.background;
        this.view("Border").getComponent(Sprite).color = uiConfg.borderColor;
        let assets: SpriteFrame = this.view("Container/Head/PicWrap/Pic").getComponent(Sprite).spriteAtlas.getSpriteFrame(props.ico);
        this.view("Container/Head/PicWrap").getComponent(Sprite).color = uiConfg.borderColor;
        this.view("Container/Head/PicWrap/Pic").getComponent(Sprite).spriteFrame = assets;
        this.view("Container/Head/TitleWrap/Title").getComponent(Label).string = props.propTxt;
        this.view("Container/Content/RichText").getComponent(RichText).string = `${getSuccessRichTxt(`+${props.value}`)} ${props.propTxt}`;

        this.node.once(Node.EventType.TOUCH_END, this._touchCard, this);
    }

    start() {

    }

    private _touchCard() {
        if (ProcessManager.instance.gameNode === GAME_NODE.LEVEL_UP) {
            CHRManager.instance.upgradeProp(this._props.prop);
            OBT_AudioManager.instance.playAudio("buy");
            this.hideNodeByPath();
        }
    }

    protected onDestroy(): void {
        this.node.off(Node.EventType.TOUCH_END, this._touchCard, this);
    }

    update(deltaTime: number) {
        
    }
}


