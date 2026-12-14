/**
 * 特殊型道具类, 所有特殊型道具继承该类
 * 特殊型道具可能包含武器
 */

import WeaponManager from "../../../CManager/WeaponManager";
import { GamePlayEventOptions, ItemInfo, WarCoreInfo, WeaponInfo } from "../../../Common/Namespace";
import { copyObject } from "../../../Common/utils";
import WeaponBasic from "../Weapons/WeaponBasic";
import WeaponBase from "../Weapons/WeaponBase";
import { HP_STATUS } from "../../../CManager/CHRManager";
import ItemBasic from "./ItemBasic";
import { BehaviorBase } from "../AtkBehavior/BehaviorBase";

export default class ItemSpec extends ItemBasic {
    // public weaponCtx: WeaponBase;
    public weaponCtx: WeaponBasic;

    protected onUse() {}

    public initWeapon(isRealTimeProp: boolean = true) {
        if (!this.props.weapon) {
            return;
        }
        const weaponCtx: WeaponBasic = WeaponManager.instance.getIWeaponCtxById(this.props.weapon);
        if (!weaponCtx) {
            console.error('ItemSpec initWeapon weaponCtx is null');
            return;
        }
        if (isRealTimeProp) {
            weaponCtx.initEvent();
        }
        weaponCtx.setItemRef(this);
        weaponCtx.updatePanel();
        this.weaponCtx = weaponCtx;
        if (this.props.quality) {
            // this.weaponCtx.setQuality(this.props.quality);
        }
    }

    public mountWeapon(initOptions = { mountNode: null }) {
        if (!this.weaponCtx) {
            return;
        }
        if (initOptions.mountNode) {
            this.weaponCtx.mountBehaviorModule(initOptions.mountNode);
            console.log('已挂载武器', this.weaponCtx);
        }
    }

    public addWeaponCnt(cnt: number) {
        this.props.weapon_cnt += cnt;
    }

    public onRhombusPunchBeforeAttack(rhombusPunchBeforeAttackParams: GamePlayEventOptions.RhombusPunchBeforeAttackParams) {};
    public onRhombusPunchAttack(rhombusPunchAttackParams: GamePlayEventOptions.RhombusPunchAttackParams) {};

    public onWarCoreAttack(behaviorRef?: BehaviorBase) {};

    public onAlertRangeEnemyEnter(alertEmyCount: number) {};
    public onAlertRangeEnemyLeave(alertEmyCount: number) {};

    public onStandingStatusEnter() {};
    public onStandingStatusLeave() {};

    public onPassWave() {};

    public onEnemyDie(dieParams: GamePlayEventOptions.EnemyDieParams) {};

    public onEnterWave() {};

    public onExitWave() {};

    public onHpChange(hpStatus: HP_STATUS) {}

    public onUpdate(dt: number) {};
}
