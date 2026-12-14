import { find, Vec3, Node, v3, tween, Sprite, Color } from "cc";
import OBT_UIManager from "../Manager/OBT_UIManager";
import DBManager from "./DBManager";
import { CHRInfo, GamePlayEvent, ITEM_QUALITY, SaveDoc } from "../Common/Namespace";
import LevelCtrl from "./Class/LevelCtrl";
import OBT from "../OBT";
import PropCtrl from "./Class/PropCtrl";
import { CurrencyCtrl } from "./Class/CurrencyCtrl";
import ProcessManager from "./ProcessManager";
import { HitInfo } from "./CombatManager";
import { getRandomNumber } from "../Common/utils";

export interface HP_STATUS {
    curHp: number;
    maxHp: number;
}

export default class CHRManager extends OBT_UIManager {
    static instance: CHRManager;

    private _CHRLoc: Vec3 = null;

    private _levelCtrl: LevelCtrl;
    private _compassNode: Node;

    public CHRDBData: any;
    public propCtx: PropCtrl;
    public currencyCtrl: CurrencyCtrl;

    public chrNode: Node;

    protected onLoad(): void {
        if (!CHRManager.instance) {
            CHRManager.instance = this
        } else {
            this.destroy();
            return;
        }

        this.rootNode = find("Canvas/GamePlay/GamePlay");

        this.CHRDBData = DBManager.instance.getDBData("CHR");
        // console.log('CHRManager Loaded')

        OBT.instance.eventCenter.on(GamePlayEvent.GAME_PALY.TIME_INIT, this.onFightBegin, this);
        OBT.instance.eventCenter.on(GamePlayEvent.GAME_PALY.FIGHT_PASS, this.onFightPass, this);
        OBT.instance.eventCenter.on(GamePlayEvent.GAME_PALY.GAME_OVER, this.onGameOver, this);

        OBT.instance.eventCenter.on(GamePlayEvent.GAME_PALY.PICK_UP_EXP, this._pickUpExp, this);
        OBT.instance.eventCenter.on(GamePlayEvent.GAME_PALY.RECOVER_EXP, this._recoverExp, this);
        OBT.instance.eventCenter.on(GamePlayEvent.GAME_PALY.PICK_UP_TROPHY, this._pickUpTrophy, this);

        OBT.instance.eventCenter.on(GamePlayEvent.PROFIT.PROFIT_CHANGE, this._reCalcProp, this);
    }

    private onFightBegin() {
        let harvest: number = this.propCtx.getPropRealValue("harvest");
        if (harvest <= 0) {
            return;
        }
        let harvestRatio: number = this.propCtx.getPropRealValue("harvest_ratio");
        if (harvestRatio <= 0) {
            return;
        }
        let harvestVal: number = Math.round(harvest * harvestRatio / 100);
        this.propCtx.upgradePropByBuff([{ prop: "harvest", value: harvestVal }]);
    }

    private onFightPass() {
        let harvest: number = this.propCtx.getPropRealValue("harvest");
        this.currencyCtrl.addCurrency(harvest);
        this._levelCtrl.addExp(harvest);

        let levelUpCnt: number = this._levelCtrl.getLevelUpCnt();
        console.log(`波次通过, 获得${levelUpCnt}次升级次数`);
        this.removeAllTempBuff();
    }

    private onGameOver() {
        this.removeAllTempBuff();
    }

    public init(saveDoc: SaveDoc) {
        this._initLevel(saveDoc.chr_slot.level);
        this._initProps(saveDoc.chr_prop);
        this._initCurrency(saveDoc.chr_slot);
        OBT.instance.eventCenter.emit(GamePlayEvent.GAME_PALY.PROP_INIT);
    }

    private _initLevel(level: number) {
        this._levelCtrl = new LevelCtrl();
        this._levelCtrl.initLevel(level);
        this._levelCtrl.on("onLevelUp", this._onLevelUp, this);
    }

    private _initProps(props: CHRInfo.PropValMap) {
        this.propCtx = new PropCtrl();
        this.propCtx.initProps(props);
    }

    private _initCurrency(slot: CHRInfo.CHRSlot) {
        this.currencyCtrl = new CurrencyCtrl();
        this.currencyCtrl.init(slot);
    }

    private _pickUpExp(expCnt: number) {
        this.addExp(expCnt);
        this.currencyCtrl.addCurrency(expCnt);

        let pickRecHpRate: number = this.propCtx.getPropRealValue("pick_rec_hp_rate");
        if (pickRecHpRate <= 0) {
            return;
        } else {
            let health: number = 1;
            if (pickRecHpRate >= 100) {
                this.propCtx.addHP(health);
            } else {
                let n: number = getRandomNumber(0, 100);
                if (n <= pickRecHpRate) {
                    console.log('拾取几何币回血');
                    this.propCtx.addHP(health);
                }
            }
        }
    }
    private _recoverExp(expCnt: number) {
        this.currencyCtrl.addStorage(expCnt);
    }
    private _pickUpTrophy() {
        // 临时，需要通过计算角色属性(战利品回血量)来得到
        let health: number = 3;
        this.propCtx.addHP(health);
    }

    private _onLevelUp(level: number) {
        console.log('升级触发事件');
        this.propCtx.upgradePropByBuff([{ prop: "hp", value: 1 }]);
        this.propCtx.addHP(1);
    }

    public resetCHRPosition() {
        this.chrNode.setPosition(v3(0, 0, 0));
    }
    public loadCHR() {
        if (this.chrNode) {
            this.chrNode.setPosition(v3(0, 0, 0));
            this.chrNode.setScale(v3(1, 1, 1));
            return;
        }
        this.chrNode = this.loadPrefab({ prefabPath: "CHR/CHR01", scriptName: "CHR" });
    }
    public showCHR() {
        this.mountNode({ node: this.chrNode, parentNode: ProcessManager.instance.unitRootNode });
    }
    public initCompass() {
        if (this._compassNode) {
            return;
        }
        this._compassNode = this.showPrefab({ prefabPath: "Compass", parentNode: ProcessManager.instance.uiRootNode });
    }
    public showCompass() {
        this.showNode(this._compassNode);
    }
    public hideCompass() {
        this.hideNode(this._compassNode);
    }
    public addExp(exp: number) {
        return this._levelCtrl.addExp(exp);
    }
    public getLevel() {
        return this._levelCtrl.level;
    }
    public getLevelUpCnt(): number {
        return this._levelCtrl.getLevelUpCnt();
    }
    public getCurrentUpgradeLevel(): number {
        return this._levelCtrl.getCurrentUpgradeLevel();
    }

    public upgradeProp(propKey: string) {
        let res: boolean = this.propCtx.upgradeProp(propKey);
        if (res) {
            OBT.instance.eventCenter.emit(GamePlayEvent.GAME_PALY.PROP_UPDATE);
        }
        this._levelCtrl.finishOnceTimeLevelUp();
        return res;
    }

    public upgradePropByBuff(buffList: CHRInfo.Buff[]) {
        let res: boolean = this.propCtx.upgradePropByBuff(buffList);
        if (res) {
            OBT.instance.eventCenter.emit(GamePlayEvent.GAME_PALY.PROP_UPDATE);
        }
        return res;
    }

    public upgradePropByTempBuff(buffList: CHRInfo.Buff[], effectTime: number): string {
        let buffId: string = this.propCtx.upgradePropByTempBuff(buffList, effectTime);
        if (buffId) {
            OBT.instance.eventCenter.emit(GamePlayEvent.GAME_PALY.PROP_UPDATE);
        }
        return buffId;
    }
    public removeTempBuff(buffId: string) {
        let res: boolean = this.propCtx.removeTempBuff(buffId);
        if (res) {
            OBT.instance.eventCenter.emit(GamePlayEvent.GAME_PALY.PROP_UPDATE);
        }
        return res;
    }
    public removeAllTempBuff() {
        this.propCtx.removeAllTempBuff();
        OBT.instance.eventCenter.emit(GamePlayEvent.GAME_PALY.PROP_UPDATE);
    }

    private _reCalcProp(propKeys: string[]) {
        this.propCtx.reCalcProps(propKeys);
        OBT.instance.eventCenter.emit(GamePlayEvent.GAME_PALY.PROP_UPDATE);
    }

    // 更新角色位置
    public setCHRLoc(loc: Vec3): void {
        this._CHRLoc = loc;
    }
    // 获取角色位置
    public getCHRLoc(): Vec3 {
        return this._CHRLoc;
    }

    // 获取当前升级等级的品质
    public getUpgradeQuality(level: number): ITEM_QUALITY {
        return this._levelCtrl.getUpgradeQuality(level);
    }

    public onEnemyHit(damageInfo: HitInfo) {
        if (damageInfo.damage > 0) {
            let hpStealVal: number = this.propCtx.getPropRealValue("hp_steal");
            if (hpStealVal > 0) {
                if (hpStealVal >= 100) {
                    this.propCtx.addHP(1);
                } else {
                    let randomNum: number = getRandomNumber(1, 100);
                    if (randomNum <= hpStealVal) {
                        this.propCtx.addHP(1);
                    }
                }
            }
        }
    }

    public die() {
        tween(this.chrNode)
            .to(0.5, { scale: v3(0) })
            .call(() => {
                // this.chrNode.removeFromParent();
            })
            .start();
    }

    protected onDestroy(): void {
        console.log('销毁角色管理ing')
        OBT.instance.eventCenter.off(GamePlayEvent.GAME_PALY.PICK_UP_EXP, this._pickUpExp, this);
        OBT.instance.eventCenter.off(GamePlayEvent.GAME_PALY.FIGHT_PASS, this.onFightPass, this);
        OBT.instance.eventCenter.off(GamePlayEvent.GAME_PALY.GAME_OVER, this.onGameOver, this);
        OBT.instance.eventCenter.off(GamePlayEvent.GAME_PALY.RECOVER_EXP, this._recoverExp, this);
        OBT.instance.eventCenter.off(GamePlayEvent.GAME_PALY.PICK_UP_TROPHY, this._pickUpTrophy, this);
        OBT.instance.eventCenter.off(GamePlayEvent.PROFIT.PROFIT_CHANGE, this._reCalcProp, this);
        this.propCtx.onDestory();
        this.propCtx = null;
        this._levelCtrl.off("onLevelUp", this._onLevelUp, this);
        this._levelCtrl.onDestory();
        this._levelCtrl = null;
        this.currencyCtrl.onDestory();
        this.currencyCtrl = null;
        this._compassNode = null;
        CHRManager.instance = null;
    }

    protected update(dt: number): void {
        if (this.propCtx && ProcessManager.instance.isOnPlaying()) {
            this.propCtx.update(dt);
        }

        // let hpRecInfo: Common.SimpleObj = this.propCtx.getHpRecInfo();
    }
}
