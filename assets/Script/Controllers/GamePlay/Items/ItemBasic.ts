/**
 * 基础道具类, 只有数值的增减的道具可继承该类
 */

import { SpriteFrame } from "cc";
import CHRManager from "../../../CManager/CHRManager";
import { CHRInfo, ITEM_QUALITY, ItemInfo, WarCoreInfo } from "../../../Common/Namespace";
import { copyObject, getDangerRichTxt, getSuccessRichTxt } from "../../../Common/utils";
import OBT from "../../../OBT";
import WeaponBase from "../Weapons/WeaponBase";
import WeaponManager from "../../../CManager/WeaponManager";
import ProcessManager from "../../../CManager/ProcessManager";

interface WeaponInitOptions {
    // 道具引用(指向创建当前武器的道具, 当武器是敌人携带时, 为空)
    // itemRef: any;
    // 武器挂载节点
    mountNode: any;
}

export default class ItemBasic {
    public props: ItemInfo.I_Item;

    public count: number = 0;
    // 当前价格=(基础价格+当前波次+(基础价格*0.1*当前波次))*角色属性'%道具价格'
    public real_price: number;
    public recover_price: number;

    public val_prefix: ItemInfo.ItemValPrefix = {
        val_1: "+-",
        val_2: "+-"
    }

    // 当属于商店道具时, 决定是否锁定在商店
    public lock: boolean = false;

    public init(itemData: ItemInfo.I_Item) {
        if (itemData) {
            const props: ItemInfo.I_Item = copyObject(itemData);
            this.props = props;
            if (itemData.global === ItemInfo.Global.ITEM) {
                let wave: number = ProcessManager.instance.waveRole.wave;
                this.real_price = Math.round(this.props.price + wave + (this.props.price * 0.1 * wave) * CHRManager.instance.propCtx.getPropRealValue("item_price"));
                let recoverRate: number = CHRManager.instance.propCtx.getPropRealValue("recover_price_rate");
                this.recover_price = Math.ceil(this.real_price * recoverRate);
            }
            this.onInit();
        }
    }

    public initWeapon(isRealTimeProp: boolean = true) {}
    public mountWeapon(initOptions: WeaponInitOptions = { mountNode: null }) {}

    protected onInit() {}

    public getGroupTxt(): string {
        let txt = "";
        switch (this.props.group) {
            case ItemInfo.Group.NORMAL: {
                txt = "道具";
            } break;
            case ItemInfo.Group.LIMIT: {
                txt = "限制的";
            } break;
            case ItemInfo.Group.SPECIAL: {
                txt = "唯一的";
            } break;
        }
        return txt;
    }

    public getAssets(): SpriteFrame {
        return OBT.instance.resourceManager.getSpriteFrameAssets(`Item/${this.props.ico}`);
    }

    public getProp(propKey: string): any {
        // return this[propKey];
    }

    public setProp(propKey: string, value: any) {
        // if (this[propKey] !== undefined) {
        //     this[propKey] = value;
        // }
    }

    // 道具介绍
    public getIntro() {
        let intro = this.props.intro;

        // 对模板的 <%XX%> 进行处理
        const valRegex = /<%([^%]+)%>/g;
        const valMatches = intro.match(valRegex)?.map(m => m.replace(/^<%|%>$/g, '')) || [];
        if (valMatches.length) {
            valMatches.forEach((key) => {
                let val: number = this[key];
                if (val) {
                    let valRichTxt: string;
                    let prefix: string = "";
                    let valPrefix: string = this.val_prefix[key];
                    if (valPrefix === "+-") {
                        prefix = val >= 0 ? "+" : "-";
                    } else {
                        prefix = valPrefix;
                    }
                    let richVal: string = `${prefix}${val}`;
                    if (val >= 0) {
                        valRichTxt = getSuccessRichTxt(richVal);
                    } else {
                        valRichTxt = getDangerRichTxt(richVal);
                    }
                    intro = intro.replace(`<%${key}%>`, valRichTxt);
                }
            })
        }

        // 对模板的 <&XX&> 进行处理
        const propRegex = /<&([^&]+)&>/g;
        const propMatches = intro.match(propRegex)?.map(m => m.replace(/^<&|&>$/g, '')) || [];
        if (propMatches.length) {
            propMatches.forEach((key) => {
                let propTxt = CHRManager.instance.propCtx.getPropInfo(key, "txt");
                if (propTxt) {
                    let propTxtRichTxt: string = getSuccessRichTxt(propTxt);
                    intro = intro.replace(`<&${key}&>`, propTxtRichTxt);
                }
            })
        }

        // 对模板的 <sXXs> 进行处理
        const sColorRegex = /<s([^s]+)s>/g;
        const sColorMatches = intro.match(sColorRegex)?.map(m => m.replace(/^<s|s>$/g, '')) || [];
        if (sColorMatches.length) {
            sColorMatches.forEach((txt) => {
                let sColorTxtRichTxt: string = getSuccessRichTxt(txt);
                intro = intro.replace(`<s${txt}s>`, sColorTxtRichTxt);
            })
        }

        // TODO: 普通道具不会对全局收益进行修正, 这段代码可以优化到特殊类里面。
        // 对模板的 <~XX,YY~>进行处理(全局修正属性)
        const amendRegex = /<~([^~]+)~>/g;
        const amendMatches = intro.match(amendRegex)?.map(m => m.replace(/^<~|~>$/g, '')) || [];
        if (amendMatches.length) {
            amendMatches.forEach((rule) => {
                let [amendProp, key] = rule.split(',')
                if (amendProp && key) {
                    let value = this[key];
                    let propTxt = CHRManager.instance.propCtx.getPropInfo(amendProp, "txt");
                    if (value && propTxt) {
                        let amendTxtRichTxt: string = getSuccessRichTxt(propTxt) + '的加成';
                        let amendValTxt: string;
                        value *= 100;
                        if (value > 0) {
                            amendValTxt = getSuccessRichTxt(`+${value}%`);
                        } else {
                            amendValTxt = getDangerRichTxt(`-${value}%`);
                        }

                        intro = intro.replace(`<~${rule}~>`, `${amendTxtRichTxt}${amendValTxt}`);
                    }
                }
            })
        }

        return intro;
    }

    // buff富文本
    public getBuffTxt() {
        let buffTxt = "";
        if (!this.props.buff_list || !this.props.buff_list.length) {
            return buffTxt;
        }
        this.props.buff_list.forEach((buff, i) => {
            buffTxt += CHRManager.instance.propCtx.getBuffTxt(buff);
            if (i !== this.props.buff_list.length - 1) {
                buffTxt += "<br/>";
            }
        });
        return buffTxt;
    }

    // 使用道具
    public use(): boolean {
        if (this.props.group === ItemInfo.Group.LIMIT) {
            if (this.count >= this.props.max) {
                return false; 
            }
        }
        if (this.props.group === ItemInfo.Group.SPECIAL) {
            if (this.count >= 1) {
                return false;
            }
        }
        this.count++;
        // 将道具中的buff应用上, 如果是读取存档, 则不能应用buff
        if (this.props.buff_list && this.props.buff_list.length && !ProcessManager.instance.saveCtrl.isOldDoc) {
            CHRManager.instance.upgradePropByBuff(this.props.buff_list);
        }

        this.onUse();
        return true;
    }

    protected onUse() {}
}
