import { Node, UITransform } from "cc";
import { CHRInfo, COLOR, Common, GamePlayEvent } from "../../Common/Namespace";
import { copyObject, getFloatNumber, getRandomNumbers, transportWorldPosition } from "../../Common/utils";
import OBT from "../../OBT";
import CHRManager from "../CHRManager";
import DBManager from "../DBManager";
import ProcessManager from "../ProcessManager";
import { BaseCtrl } from "./BaseCtrl";
import GUI_GamePlayManager from "../GUI_GamePlayManager";
import Profit from "./Profit";
import RealTimeEventManager from "../RealTimeEventManager";

/**
 * TODO: 升级逻辑
 * 根据角色等级决定刷新品质
 * 1-3 白色
 * 4 概率蓝色
 * 5 全蓝
 * 6-8 概率蓝色
 * 9 概率紫色
 * 10 全紫
 * 11-14 概率白、蓝、紫
 * 15 全紫
 * 16-18 概率白、蓝、紫
 * 19 概率白、蓝、紫、红
 * 20 全红
 * 逢5全红、其他都是概率白、蓝、紫、红
 * 
 * 考虑不同核心有没有对应的特殊属性(元素伤害？风、冰、火、雷)
 */

export default class PropCtrl extends BaseCtrl {
    public propDBData: CHRInfo.PropDBData;
    // 升级时，直接修改propMap里面的数据
    public propMap: CHRInfo.PropMap;
    public propGroup: CHRInfo.PropGroup;
    public qualityConfig: CHRInfo.QualityConfig;

    private _curHP: number = 0;

    // 触发刷新的次数
    private _refreshTime: number = 0;
    // 下次刷新的费用
    private _nextRefreshCost: number = 0;
    // 可升级的属性(随机)
    public preUpgradeList: CHRInfo.upgradeProp[] = [];

    protected tempBuffMap: CHRInfo.BuffMap = {};
    protected buffId: number = 1;

    private _hpRecTime: number = 0;

    constructor() {
        super();

        this.propDBData = DBManager.instance.getDBData("CHRPropConfig");
        this.propMap = this.propDBData.prop_def;
        this.propGroup = this.propDBData.prop_group;
        this.qualityConfig = this.propDBData.quality_config;
    }

    public initHP() {
        let maxHP: number = this.propMap["hp"].real_val;
        this._curHP = maxHP;
        OBT.instance.eventCenter.emit(GamePlayEvent.GAME_PALY.HP_CHANGE, this._curHP);
    }
    public addHP(n: number) {
        if (n === 0) {
            return;
        }

        let maxHP: number = this.propMap["hp"].real_val;
        if (n > 0) {
            if (this._curHP === maxHP) {
                return;
            }
            this._curHP = this._curHP + n > maxHP ? maxHP : this._curHP + n;
        } else {
            this._curHP = this._curHP + n < 0 ? 0 : this._curHP + n;
        }
        OBT.instance.eventCenter.emit(GamePlayEvent.GAME_PALY.HP_CHANGE, this._curHP);
        RealTimeEventManager.instance.onHpChange({ curHp: this._curHP, maxHp: maxHP });
    }
    public getCurrentHP(): number {
        return this._curHP;
    }

    public getPropInfo(propKey: string, attrKey?: string) {
        return attrKey ? this.propMap[propKey][attrKey] : this.propMap[propKey];
    }
    // new ..
    public getPropBasicValue(propKey: string) {
        return Math.round(this.propMap[propKey].basic_val);
    }
    public getPropValue(propKey: string) {
        return Math.round(this.propMap[propKey].real_val);
    }
    public getPropRealValue(propKey: string): number {
        let prop: CHRInfo.Prop = this.getPropInfo(propKey);
        let basicVal: number = Math.round(prop.basic_val);
        let val: number = Math.round(prop.real_val) || 0;
        if (basicVal === 0) {
            if (prop.percent) {
                // if (prop.prop === "pen_dmg") {
                //     return getFloatNumber(val / 100, 4);
                // }
                // 存在百分比类型的属性，但基础值为0(灵活)
                return val;
            } else {
                return val;
            }
        } else {
            if (prop.percent) {
                if (prop.prop === "pen_dmg" || prop.prop === "recover_price_rate") {
                    return getFloatNumber((basicVal + val) / 100, 4);
                }
                return getFloatNumber(basicVal + basicVal * val / 100, 4);
            } else {
                return basicVal + val;
            }
        }
    }

    public reCalcProps(propKeys: string[]) {
        propKeys.forEach((propKey: string) => {
            this.propMap[propKey].real_val = Math.round(this.propMap[propKey].val * (Profit[propKey] || 1));
        })
    }

    public getPropsData(): CHRInfo.PropValMap {
        let data: CHRInfo.PropValMap = {};
        for (let prop in this.propMap) {
            data[prop] = this.propMap[prop].val;
        }
        return data;
    }
    private _getPropsList(group?: CHRInfo.GroupKeys): CHRInfo.Prop[] {
        const propList: CHRInfo.Prop[] = [];
        const propKeyList: string[] = this.propGroup[group];
        propKeyList.forEach(propKey => {
            propList.push(this.propMap[propKey])
        });
        return propList;
    }
    public getMainPropsList() {
        return this._getPropsList(CHRInfo.GroupKeys.major);
    }
    public getSubPropsList() {
        return this._getPropsList(CHRInfo.GroupKeys.sub);
    }

    // private _syncPropList() {
    //     this.propList.forEach(propAttr => {
    //         propAttr.value = this._props[propAttr.prop];
    //     });
    // }

    public initProps(props: CHRInfo.PropValMap) {
        for (let prop in props) {
            if (this.propMap[prop]) {
                let val: number = Math.round(props[prop]);
                this.propMap[prop].val = val;
                this.propMap[prop].real_val = Math.round(val * (Profit[prop] || 1));
            }
        }
        // console.log(this.propMap)
    }

    private _getPreUpgradeProps(): string[] {
        // 主要属性才可升级
        let majorProps: string[] = this.propGroup[CHRInfo.GroupKeys.major];
        let randomIdxList: number[] = getRandomNumbers(0, majorProps.length - 1, 3);
        let props: string[] = [];
        for (let i = 0; i < randomIdxList.length; i++) {
            let idx: number = randomIdxList[i];
            props.push(majorProps[idx]);
        }
        return props;
    }

    // 刷新花费, 目前固定为1
    private _setNextRefreshCost() {
        let wave: number = ProcessManager.instance.waveRole.wave;
        let boost: number = 0;
        if (wave <= 4) {
            boost = 1;
        } else {
            boost = Math.round(0.4 * wave);
        }
        this._nextRefreshCost = Math.round(wave * 0.75 + boost * this._refreshTime);

        OBT.instance.eventCenter.emit(GamePlayEvent.STORE.LEVEL_UP_REF_COST_CHANGE, this._nextRefreshCost);
    }

    // 获取升级列表
    public refreshPreUpgradeList(autoRefresh?: boolean): boolean {
        if (autoRefresh) {
            this._refreshTime = 0;
        } else {
            // 扣钱
            let nowCurrency: number = CHRManager.instance.currencyCtrl.getCurrency();
            // 金币不够
            if (nowCurrency - this._nextRefreshCost < 0) {
                // console.log('金币不足');
                return false;
            }
            // 这个方法里面做扣金币操作
            CHRManager.instance.currencyCtrl.addCurrency(-this._nextRefreshCost);

            this._refreshTime++;
        }

        let props: string[] = this._getPreUpgradeProps();
        const list: CHRInfo.upgradeProp[] = [];
        let upgradeLevel: number = CHRManager.instance.getCurrentUpgradeLevel();
        props.forEach(prop => {
            // 获取升级卡片的品质
            let quality = CHRManager.instance.getUpgradeQuality(upgradeLevel);
            let propInfo: CHRInfo.Prop = this.getPropInfo(prop);
            list.push({
                prop,
                propTxt: propInfo.txt,
                ico: propInfo.ico,
                // 品质
                quality,
                value: this.qualityConfig[prop][quality - 1]
                // pos: true -> 当value值为正数时，为正向buff；false -> value值为负数时，为正向buff
                // percent: propInfo.percent
            })
        })

        this.preUpgradeList = list;
        OBT.instance.eventCenter.emit(GamePlayEvent.STORE.LEVEL_UP_LIST_UPDATE);

        this._setNextRefreshCost();
        return true;
    }

    public upgradeProp(propKey: string): boolean {
        if (this.propGroup[CHRInfo.GroupKeys.major].indexOf(propKey) === -1) {
            return false;
        }
        if (!this.preUpgradeList.length) {
            return false;
        }
        // let prop: CHRInfo.upgradeProp;
        for (let item of this.preUpgradeList) {
            if (item.prop === propKey) {
                let val: number = Math.round(this.propMap[propKey].val);
                this.propMap[propKey].val = val + item.value;
                this.propMap[propKey].real_val = Math.round(this.propMap[propKey].val * (Profit[propKey] || 1))
                break;
            }
        }

        // 选择一个升级属性后不可再继续升级，所以清空
        this.preUpgradeList = [];

        // this._syncPropList();

        return true;
    }

    public upgradePropByBuff(buffList: CHRInfo.Buff[]): boolean {
        if (!buffList || !buffList.length) {
            return false;
        }
        buffList.forEach((buff: CHRInfo.Buff) => {
            this.propMap[buff.prop].val = Math.round(this.propMap[buff.prop].val + buff.value);
            this.propMap[buff.prop].real_val = Math.round(this.propMap[buff.prop].val * (Profit[buff.prop] || 1))
        });
        return true;
    }

    // 获取buff文本，如+5生命
    public getBuffTxt(buff: CHRInfo.Buff) {
        let prop: CHRInfo.Prop = this.getPropInfo(buff.prop);
        let propTxt: string = prop.txt;
        let oValue: number = buff.value;
        let value: string = `${oValue}`;
        if (oValue > 0) {
            value = `+${oValue}`;
        }
        
        if (prop.percent) {
            value = `${value}%`;
            propTxt = propTxt.replace("%", "");
        }
        
        let color: string = this.getBuffTxtColor(buff);
        let txt = `<color=${color}>${value}</color>${propTxt}`;
        return txt;
    }
    public getBuffTxtColor(buff: CHRInfo.Buff): string {
        let prop: CHRInfo.Prop = this.getPropInfo(buff.prop);
        let value = buff.value;
        let forward_val: boolean = prop.forward_val;
        let color: string = "";
        if (value === 0) {
            color = COLOR.NORMAL;
        } else if (value > 0) {
            if (forward_val) {
                color = COLOR.SUCCESS;
            } else {
                color = COLOR.DANGER;
            }
        } else {
            if (forward_val) {
                color = COLOR.DANGER;
            } else {
                color = COLOR.SUCCESS;
            }
        }
        return color;
    }

    // 获取当前防御减伤
    public getDefReduceRate(): number {
        let def: number = this.getPropRealValue("def");
        def = def <= 0 ? 0 : def;
        return 1 - 1 / (def / 15 + 1);
    }

    // 获取当前生命再生回复1点生命值的时间
    // 生命再生的第一点属性值将增加0.20HP/s回复速度. 其余属性点将增加0.089HP/s回复速度
    public getHpRecInfo(): Common.SimpleObj {
        let hp_rec: number = this.getPropRealValue("hp_rec");
        if (hp_rec <= 0) {
            return {
                speed: 0,
                time: 0
            };
        }

        let val: number = getFloatNumber(0.20 + (hp_rec - 1) * 0.089, 3);
        return {
            speed: getFloatNumber(val, 2),
            time: getFloatNumber(1 / val, 2)
        };
    }

    /**
     * 给角色临时buff，临时buff在effectTime时间内生效
     * 当effectTime=-1时, 在当前波次全局生效
     */
    public upgradePropByTempBuff(buffList: CHRInfo.Buff[], effectTime: number): string {
        if (!buffList || !buffList.length) {
            return "";
        }

        let buff: CHRInfo.Buff[] = copyObject(buffList);
        this.tempBuffMap[++this.buffId] = {
            buffList: buff,
            expireTime: effectTime
        };

        this.upgradePropByBuff(buff);

        return this.buffId + "";
    }

    public removeTempBuff(buffId: string): boolean {
        if (!this.tempBuffMap[buffId]) {
            return false;
        }
        let buff = this.tempBuffMap[buffId];
        let buffList: CHRInfo.Buff[] = [];
        for (let item of buff.buffList) {
            buffList.push({
                prop: item.prop,
                value: -item.value
            });
        }
        this.upgradePropByBuff(buffList);
        delete this.tempBuffMap[buffId];
        return true;
    }

    public removeAllTempBuff() {
        for (let buffId in this.tempBuffMap) {
            this.removeTempBuff(buffId);
        }
    }

    public update(dt: number) {
        for (let buffId in this.tempBuffMap) {
            let buff = this.tempBuffMap[buffId];
            if (buff.expireTime === -1) {
                continue;
            }
            if (buff.expireTime > 0) {
                buff.expireTime -= dt;
            } else {
                this.removeTempBuff(buffId);
            }
        }

        let hpRecInfo: Common.SimpleObj = this.getHpRecInfo();
        if (hpRecInfo.time) {
            this._hpRecTime += dt;
            if (this._hpRecTime >= hpRecInfo.time) {
                this.addHP(1);
                this._hpRecTime = 0;
            }
        }
    }

    public onDestory(): void {
        super.onDestory();
        this.propMap = {};
        this.tempBuffMap = {};
    }
}
