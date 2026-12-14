import { Color, Size, Vec3, view, Node } from "cc"
import ItemBase from "../Controllers/GamePlay/Items/ItemBase"
import WeaponBase from "../Controllers/GamePlay/Weapons/WeaponBase"
import { BehaviorBase } from "../Controllers/GamePlay/AtkBehavior/BehaviorBase"

export enum GAME_NODE {
    FIGHTING, // 进行中
    PASS_FIGHT, // 通过
    CORE_SELECT, // 核心选择
    CORE_UPGRADE, // 核心升级
    CHEST_OPEN, // 宝箱开启
    LEVEL_UP, // 升级中
    PASS_LEVEL_UP, // 升级结束
    PREPARE, // 备战中
    PASS_PREPARE, // 备战结束
    GAME_OVER, // 游戏结束
    VICTORY // 游戏胜利
}

export enum Camp {
    ALLY = 1,
    ENEMY = 2
}

export namespace Common {
    export interface SimpleObj {
        [str: string]: number | number
    }
}

export namespace GraphicsInfo {
    export interface GraphicsConfig {
        size: number
    }

    export interface GraphicsConfigMap {
        [str: string]: GraphicsConfig
    }
}

export namespace GamePlayEvent {
    export enum COMPASS {
        TOUCH_START = 10,
        TOUCH_END,
        TOUCH_MOVE
    }

    export enum GAME_PALY {
        FIGHT_START = 15,
        TIME_INIT,
        TIME_REDUCE_TINY,
        TIME_REDUCE,
        FIGHT_PASS,
        GAME_OVER,
        PAUSE,
        // 精英敌人清除
        ELITE_ENEMY_CLEAN_OFF,
        CORE_SELECT_TIME_INIT,
        CORE_SELECT_DEAD_TIME,
        CORE_SELECT_TIME_REDUCE,
        CORE_SELECT_TIMEOUT,
        CORE_SELECT_FINISH,
        CORE_UPGRADE_TIME_INIT,
        CORE_UPGRADE_DEAD_TIME,
        CORE_UPGRADE_TIME_REDUCE,
        CORE_UPGRADE_TIMEOUT,
        CORE_UPGRADE_FINISH,
        CHEST_OPEN_TIME_INIT,
        CHEST_OPEN_TIME_REDUCE,
        CHEST_OPEN_DEAD_TIME,
        CHEST_OPEN_TIMEOUT,
        CHEST_OPEN_FINISH,
        ATK_CORE_CHANGE,
        CORE_EXP_CHANGE,
        CORE_UPGRADE,
        LEVEL_UP,
        LEVEL_UP_TIME_INIT,
        LEVEL_UP_TIME_REDUCE,
        LEVEL_UP_DEAD_TIME,
        LEVEL_UP_TIMEOUT,
        LEVEL_UP_FINISH,
        DROP_ITEM_RECOVER_FINISH,
        PREPARE_TIME_INIT,
        PREPARE_TIME_REDUCE,
        PREPARE_DEAD_TIME,
        PREPARE_TIMEOUT,
        PREPARE_FINISH,
        BACKPACK_INIT,
        ITEM_CHANGE,
        PICK_UP_EXP,
        PICK_UP_TROPHY,
        RECOVER_EXP,
        EXP_CHANGE,
        HP_CHANGE,
        PROP_INIT,
        PROP_UPDATE
    }

    export enum GUI {
        SHOW_GAME_PLAY = 100,
        HIDE_GAME_PLAY,
        SHOW_PROP_UI,
        SHOW_PREVIEW_ITEM_UI,
        // HIDE_PREVIEW_ITEM_UI,
        UPDATE_PROP_ITEM_ACTIVE,
        UPDATE_TROPHY_ICON,
        SHOW_PREVIEW_WAR_CORE_UI,
        SHOW_PREVIEW_UPGRADE_PACK_UI
    }

    export enum STORE {
        LEVEL_UP_LIST_UPDATE = 130,
        STORE_ITEM_LIST_UPDATE,

        LEVEL_UP_REF_COST_CHANGE,
        STORE_REF_COST_CHANGE
    }

    export enum CURRENCY {
        CURRENCY_CHANGE = 140,
        STORAGE_CHANGE
    }

    export enum PROFIT {
        PROFIT_CHANGE = 150
    }

    // export enum ITEM_EVENT {
    //     UPGRADE_MIRROR_ATK_RATE
    // }
}

export namespace GamePlayEventOptions {
    export interface EnemyDieParams {
        vector: Vec3,
        // 死亡坐标
        loc: Vec3,
        bullet: string,
        dmg: number,
        id: string
    }

    export interface RhombusPunchBeforeAttackParams {
        speed: number,
        distance: number,
        loc: Vec3,
        vector: Vec3
    }
    export interface RhombusPunchAttackParams {
        behaviorRef: BehaviorBase,
        loc: Vec3,
        vector: Vec3
    }
}

export interface SaveDoc {
    difficulty: string,
    wave: number,
    status: number,
    unlock_war_core: boolean,
    // 和CHRProp.Prop一样
    chr_prop: CHRInfo.PropValMap,
    chr_slot: CHRInfo.CHRSlot,
    store_list: string[],
    store_lock_list: string[],
    backpack: string[]
}

export namespace GameConfigInfo {
    export interface EMYSpawnRole {
        enemy_type: string,
        spawn_mode?: string,
        spawn_rate?: number,
        // 总生成数量
        spawn_total?: number,
        // 一次生成的数量
        spawn_once_time: number,
        spawn_interval: number,
        // 生成位置模式 random随机, pixed->固定位置, corners->屏幕四个角落",
        spawn_pattern: string,
        spawn_point: Point,
        // 批量生成模式
        batch_mode: string,
        start_delay: number,
        spawn_duration: number,
        // 总生成次数
        spawn_count: number,
        // 当前生成次数
        spawned_count: number,
        // 下次生成时间
        next_spawn_time: number,
        // 是否生成完毕
        spwaned: boolean,
        // 是否在逃跑(超时)掉落战利品
        timeout_drop_trophy?: boolean
    }

    export interface EmyPreloadConfig {
        emyId: string,
        count: number
    }

    export interface BulletPreloadConfig {
        code: string,
        count: number
    }

    export interface PreloadConfig {
        alert: number,
        exp: number,
        exp_particle: number,
        trophy: number,
        chest1: number,
        emy: EmyPreloadConfig[],
        emy_particle: number,
        bullet_particle: number,
        dmg_txt: number
    }

    export enum WAVE_TYPE {
        NORMAL = 1,
        ELITE = 2
    }

    export interface TrophyConfig {
        [enemy_type: string]: ItemInfo.TROPHY_TYPE
    }

    export interface WaveRole {
        wave: number,
        wave_type: WAVE_TYPE,
        final_wave?: number,
        duration: number,
        max_emy: number,
        max_emy_elite_fight: number,
        preload: PreloadConfig,
        spawn_roles: EMYSpawnRole[],
        trophy_config?: TrophyConfig
    }

    export interface GameConfig {
        waves: WaveRole[]
    }
}

export namespace DifficultyInfo {
    export interface EmyGrowth {
        hp_growth: number,
        dmg_growth: number
    }
    export interface EmyGrowthMap {
        [emyCode: string]: EmyGrowth
    }
    export interface Difficulty {
        level: number,
        name: string,
        code: string,
        emy_growth: EmyGrowthMap
    }
    export interface DifficultyMap {
        [difficultyCode: string]: Difficulty
    }
    export interface DifficultyDBData {
        difficulty_config: DifficultyMap
    }
}

export namespace WarCoreInfo {
    export interface WarCore extends ItemInfo.Item {
        ico_gaming: string,
        upgrade_pool: string[]
    }
    export interface WarCoreMap {
        [warCoreId: string]: WarCore
    }

    export interface AtkWarCoreAttr {
        id: string,
        name: string,
        intro: string,
        icon_ui: string,
        icon_gaming: string,
        item?: string,
        itemCtx?: ItemBase,

        weapon: string,
        weaponCtx: WeaponBase,
        // 升级包池
        upgrade_pool: string[]
    }

    export interface I_WarCoreAttr extends ItemInfo.I_Item {
        upgrade_pool?: string[]
    }

    export interface AtkWarCoreMap {
        [atkWarCoreId: string]: AtkWarCoreAttr
    }

    export interface I_WarCoreMap {
        [warCoreCode: string]: I_WarCoreAttr
    }

    export interface WarCoreUpgradePack {
        id: string,
        name: string,
        intro: string,
        atk_intro: string,
        icon_ui: string,
        buff_list?: CHRInfo.Buff[],
        bullet?: string
    }

    export interface WarCoreDBData {
        atk_war_core_def: WarCoreMap,
        pub_atk_war_core: string[]
    }

    export interface I_WarCoreDBData {
        war_core_def: I_WarCoreMap,
        pub_war_core: string[],
        upgrade_pack_def: ItemInfo.ItemMap
    }
}

export namespace CHRInfo {
    export interface Buff {
        prop: string,
        value?: number
    }
    export interface BuffMap {
        [buffId: string]: {
            buffList: Buff[],
            expireTime: number
        }
    }

    export interface Prop {
        prop: string,
        txt: string,
        val: number,
        // 实际修正后的值
        real_val: number,
        basic_val: number,
        forward_val: boolean,
        percent: boolean,
        intro: string,
        ico?: string
    }
    export interface PropValMap {
        [prop: string]: number
    }
    export interface PropMap {
        [prop: string]: Prop
    }
    export enum GroupKeys {
        major = 'major',
        sub = 'sub',
        unvisiable = 'unvisiable'
    }
    export interface PropGroup {
        major: string[],
        sub: string[],
        unvisiable: string[]
    }
    export interface QualityConfig {
        [prop: string]: number[]
    }
    export interface PropDBData {
        prop_def: PropMap,
        prop_group: PropGroup,
        quality_config: QualityConfig
    }

    // 角色基础数值支撑属性
    export interface CHRBasicProps {
        basic_dmg: number,
        basic_spd: number,
        basic_exp_eff: number,
        basic_pick_range: number
    }

    export interface CHRSlot {
        atk_core: string,
        upgrade_slot: string[],
        level: number,
        currency: number,
        storage: number,
        core_level: number,
        core_exp: number
    }

    export interface CHRProps {
        hp: number,
        range: number,
        atk_spd: number,
        dmg: number,
        // range_dmg: 0,
        // melee_dmg: 0,
        def: number,
        spd: number,
        avd: number,
        exp_eff: number,
        pen_dmg: number,
        pick_range: number
    }
    export interface CHRPropsAttr {
        prop: string,
        propTxt?: string,
        group?: string,
        value?: number,
        // 是否使用百分比计算
        percent?: boolean,
        // true -> 当value值为正数时，为正向buff；false -> value值为负数时，为正向buff
        buff_pos?: boolean
    }

    // export interface BasicProps {
    //     key: string,
    //     label?: string,
    //     group?: number,
    //     value?: number,
    //     // 是否使用百分比计算
    //     percent?: boolean,
    //     // true -> 当value值为正数时，为正向buff；false -> value值为负数时，为正向buff
    //     buff_pos?: boolean
    // }

    export interface upgradeProp {
        prop: string,
        propTxt: string,
        ico: string,
        quality: number,   // 品质
        // TODO: 需要根据当前角色等级，调整刷出 低级/中级/高级 升级属性的概率
        value: number
    }
}

export namespace ItemInfo {
    // 道具全局分组, 1->商店道具 2->核心内置道具 3->核心升级包道具
    export enum Global {
        ITEM = 1,
        WARCORE_ITEM,
        CORE_UPGRADE_ITEM
    }

    // 普通道具和特殊道具
    export enum Type {
        NORMAL = 1,
        SPECIAL
    }

    export enum Group {
        NORMAL = 1,
        LIMIT,
        SPECIAL
    }

    export interface Item {
        id: string,
        global: Global,
        type: Type,
        quality: ITEM_QUALITY,
        label: string,
        intro?: string,
        group: Group,
        ico: string,
        max: number,
        price: number,
        lock: boolean,
        buff_list: CHRInfo.Buff[],
        val_1?: number,
        val_2?: number,
        val_prefix?: ItemValPrefix,
        weapon?: string,
        not_open?: boolean
    }

    export interface I_Item {
        code: string,
        // 道具类型 普通=1, 特殊=2
        type: Type,
        // 道具全局分组, 1->商店道具 2->核心内置道具 3->核心升级包道具
        global: Global,
        // 道具分组, 1->普通 2->限制 3->独特的
        group: Group,
        // 当group为2 limit(限制)时, 该属性生效
        max?: number,
        quality: ITEM_QUALITY,
        // 道具名称
        name: string,
        // 道具介绍
        intro: string,
        ico: string,
        ico_gaming: string,
        price?: number,
        buff_list?: CHRInfo.Buff[],
        weapon?: string,
        weapon_cnt?: number,
        // 是否开放, 为false时, 不会出现在商店。默认为true
        unlock?: boolean
    }

    export interface ItemMap {
        [itemId: string]: I_Item
    }

    export interface StoreItemPool {
        [ITEM_QUALITY.LV1]: string[],
        [ITEM_QUALITY.LV2]: string[],
        [ITEM_QUALITY.LV3]: string[],
        [ITEM_QUALITY.LV4]: string[]
    }

    export interface ItemData {
        item_def: ItemMap
    }

    export interface ItemValPrefix {
        val_1?: string,
        val_2?: string
    }

    export interface GroupMap {
        [Group.NORMAL]: string[],
        [Group.LIMIT]: string[],
        [Group.SPECIAL]: string[]
    }

    // 背包定义
    export interface BackpackItem {
        id: string,
        count: number
    }

    export enum TROPHY_TYPE {
        NONE = 0,
        NORMAL = 1,
        CORE = 2,
        CORE_UPGRADE = 3,
        CHEST,
        GREAT_CHEST
    }

    export interface CardUIConfig {
        border: string,
        borderColor: Color,
        color: Color,
        background: Color,
        darkBackground: Color
    }

    export interface CardUIConfigMap {
        [level: string]: CardUIConfig
    }
}

export namespace WeaponInfo {
    export interface WeaponDBData {
        weapon_def: WeaponMap
    }
    export interface IWeaponDBData {
        weapon_def: IWeaponMap
    }

    export interface WeaponMap {
        [WeaponId: string]: Weapon
    }
    export interface IWeaponMap {
        [WeaponId: string]: IWeapon
    }

    export interface Weapon {
        id: string,
        intro?: string,
        bullet: string,
        split?: number, // 分裂
        penetrate?: number, // 贯穿数
        pen_dmg?: number, // 贯穿伤害百分比
        split_dmg_rate?: number, // 目标被一次攻击的多个子弹击中的伤害比例
        count?: number, // 生成数量
        range?: number,
        cd?: number[],
        ctl?: number[], // 暴击率
        ctl_dmg_rate?: number, // 暴击倍率
        repel?: number[], // 击退力
        base_dmg: number,
        dmg: number,
        boost: BoostConfig
    }
    
    export interface IWeapon {
        code: string,
        type: WEAPON_TYPE,
        camp: Camp,
        intro: string,
        bullet: string,
        quality: ITEM_QUALITY,
        damage: number[],
        range: number,
        min_range?: number,
        cd: number[],
        crit_rate: number[],
        crit_dmg_rate: number,
        boost: BoostConfig,
        penetrate?: number, // 贯穿数, 如果为100, 则无限次穿透
        penetrate_damage?: number, // 贯穿伤害
        repel?: number, // 击退力
        slowdown?: number, // 对敌人的减速值
        slowdown_time?: number, // 减速时间
        global?: boolean // 是否全局武器, 如果是, 会挂载到根节点而非角色节点
    }
    // 武器实时数据, 受面板加成, cd、crit_rate等属性为数字, 由quality决定
    export interface WeaponRealTimeProps {
        code: string,
        type: WEAPON_TYPE,
        camp: Camp,
        intro: string,
        bullet: string,
        quality: ITEM_QUALITY,
        damage: number,
        range: number,
        min_range?: number,
        cd: number,
        crit_rate: number,
        crit_dmg_rate: number,
        boost: BoostRealTimeConfig,
        penetrate?: number, // 贯穿数
        penetrate_cnt?: number, // 贯穿次数
        penetrate_damage?: number, // 贯穿伤害
        repel?: number, // 击退力
        slowdown?: number, // 对敌人的减速值
        slowdown_time?: number, // 减速时间
        global?: boolean // 是否全局武器, 如果是, 会挂载到根节点而非角色节点
    }
}

// export type Point = [number, number];
export interface Point {
    [idx: number]: number
}

export namespace EMYInfo {
    export interface EMYDropInfo {
        id: string,
        code: string,
        exp_drop_rate: number,
        trophy_drop_rate: number,
        exp_cnt: number
    }
    export interface EMYDropData {
        [EMYId: string]: EMYDropInfo
    }
    export interface EMYProps extends EMYDropInfo {
        cld: number,
        script?: string,
        type: string,
        move: string,
        attack: string,
        attack_cd: number,
        attack_range?: number,
        broken_point: Point[] | Point[][],
        pic: string,
        spd: number,
        // 基础生命值、伤害、特殊伤害
        hp: number,
        // dmg?: number,
        // spec_dmg?: number,
        timeout_drop_trophy?: boolean,
        // 生命每波增长百分比
        // hp_growth: number,
        // 生命每波增长百分比
        // dmg_growth?: number,
        // spec_dmg_growth?: number,
        // 实际生命值、伤害、特殊伤害
        c_hp: number,
        // c_dmg?: number,
        // c_spec_dmg?: number,
        // 质量, 与武器击退属性相抵
        weight?: number
    }
    export interface EMYNormalData {
        [EMYId: string]: EMYProps
    }
    export interface EMYDBData {
        // EMY_def: EMYNormalData
        [EMYId: string]: EMYProps
    }
    export interface EMYBuff {
        [buffKey: string]: {
            value: number,
            expireTime: number
        }
    }

    export interface RealTimeInfo {
        x?: number,
        y?: number,
        dis?: number,
        alive: number
    }
    
    export interface ChooseTargetCallback {
        (isCanBeAttacked?: any, target?: RealTimeInfo): void
    }

    export interface ChooseTargetRes {
        isCanBeAttacked: boolean,
        realTimeEnemyInfo: RealTimeInfo
    }

    export interface CreateAnEnemyParams {
        enemyType: string,
        // 生成位置模式
        spawnPattern: string,
        // 生成点位
        spawnPoint?: Point,
        // 关系 normal->正常敌对 peace->中立
        relation?: string
    }

    export interface CreateEMYParams extends CreateAnEnemyParams {
        enemyCount: number,
        // 批量生成模式
        batchMode: string
    }

    export enum ATTACK_STAGE {
        NONE = 1,   // 无
        BEFORE_ATTACK, // 前摇
        ENERGY_CHARGE,  // 凝滞、蓄力
        ATTKING, // 攻击中
        AFTER_ATTACK // 后摇
    }
}

export namespace GameCollider {
    export enum TAG {
        DROP_ITEM_PICKER = 9,
        CHR_RANGE_ALERT = 10,
        CHR_RANGE_ATTACK = 11,

        DROP_ITEM_EXP = 20,
        DROP_ITEM_TROPHY = 21,
        DROP_ITEM_CORE = 22,

        PEACE = 96,
        EMY_01 = 100,
        EMY_02 = 101,

        // 子弹碰撞id
        BULLET_BASE = 500,
        BULLET_ORBITS_KNIFE = 503,

        BULLET_EMY_BODY = 540
    }

    export enum GROUP {
        DEFAULT = 1<<0,
        CHR = 1<<1,
        CORE_DOMAIN = 1<<2,
        ENEMY = 1<<3,
        CHR_BULLET = 1<<4,
        PICK_DOMAIN = 1<<5,
        DROP_ITEM = 1<<6,
        EMY_BULLET = 1<<7
        // CTR_RIM = 1<<5,
    }
}

export namespace BulletInfo {
    export interface IBulletAttr {
        code: string,
        prefab: string,
        type: number,
        script: string,
        speed: number,
        boost_speed?: number,
        // 最大飞行距离
        max_dis?: number,
        // 穿透数
        penetrate?: number,
        // 穿透伤害(0-1), 不超过1
        penetrate_dmg?: number,
        // 效果持续帧数
        effect_frame?: number
    }

    export interface BulletAttr {
        id: string,
        prefab: string,
        type: string,
        script: string,
        damage?: [number],
        speed: number,
        // 最大飞行距离
        max_dis: number,
        // 贯穿/穿透属性, 子弹配置不配置这些属性, 由weapon决定
        penetrate: number,  // 默认为0
        pen_dmg: number,
        is_penetrate: boolean,  // 是否已经贯穿过
        cld: number,
        boost?: BoostConfig,
        // 是否为核心创建的子弹
        isCoreBullet?: boolean
    }

    export interface BulletPachData {
        penetrate?: number,
        pen_dmg?: number
    }
    export interface BulletPachMap {
        [bulletId: string]: BulletPachData
    }

    export interface BulletDBData {
        [bulletId: string]: BulletAttr
    }

    export interface IBulletDBData {
        [bulletId: string]: IBulletAttr
    }

    export interface BulletRealTimeAttr {
        bulletId: string,
        base_dmg: number,
        dmg: number,
        boost?: BoostConfig,
        repel: number[]
    }

    export interface BulletCldData {
        [cld: string]: BulletAttr
    }

    // 子弹初始化参数
    export interface BulletInitParams {
        attr: BulletAttr,
        vector: Vec3,
        // 指定enemyId, 是敌人创建的子弹, 伤害计算由GameConfig提供
        enemyId?: string,
        // 忽略打击目标, 设置这个将不会对忽略的目标造成伤害, 存入目标的uuid
        ignoreList?: string[],
        // 子弹群组id, 当被同一群组子弹多次击中时, 可设置伤害缩减
        groupId?: number,
        sleep?: boolean
    }

    export interface CreateBulletNodeParams {
        bulletId: string,
        position: Vec3,
        vector: Vec3
    }

    export interface CreateBulletParams extends CreateBulletNodeParams {
        enemyId?: string,
        ignoreList?: string[],
        groupId?: number,
        penetrate?: number,
        pen_dmg?: number,
        // 子弹挂载的节点
        rootNode?: Node,
        // 是否休眠, 当sleep=true时, 子弹不动. 默认不休眠
        sleep?: boolean,
        // 是否是核心创建的子弹
        isCoreBullet?: boolean
    }
}

export namespace DamageInfo {
    export interface DamageAttr {
        isCtitical: boolean,
        dmg: number
    }

    export interface ShowDamageTxtOptions extends DamageAttr {
        position: Vec3,
        isEnemy?: boolean
        // 是否是回血类型, 只有在isEnemy为false时生效
        isHealth?: boolean,
    }
}

export interface BoostConfig {
    [prop: string]: number[]
}
export interface BoostRealTimeConfig {
    [prop: string]: number
}

// 刷新概率配置相关
export namespace RateConfig {
    export interface StoreConfigItem {
        [ITEM_QUALITY.LV1]: number,
        [ITEM_QUALITY.LV2]: number,
        [ITEM_QUALITY.LV3]: number,
        [ITEM_QUALITY.LV4]: number
    }
    export interface StoreConfig {
        [levelRange: string]: StoreConfigItem
    }

    export interface RateConfigDBData {
        upgrade_store_rate_config: StoreConfig,
        item_store_rate_config: StoreConfig
    }
}

const windowSize: Size = view.getVisibleSize();
export const SCREEN_WIDTH = windowSize.width;
export const SCREEN_HEIGHT = windowSize.height;
// 速度1，实际等于 1*PIXEL_UNIT = 20px/s
export const PIXEL_UNIT = 20;

export const FLASH_TIME: number = 0.06;
// 生成敌人与角色的最小距离
export const SAFE_DISTANCE: number = 160;

export const MAX_WAR_CORE_LEVEL: number = 4;

// 击退时间
export const REPEL_TIME: number = 0.1;

export enum WEAPON_TYPE {
    MELEE = 1,
    RANGE = 2
}

export enum ITEM_QUALITY {
    LV1 = 1,
    LV2 = 2,
    LV3 = 3,
    LV4 = 4
}

export const ItemCardUIConfigMap: ItemInfo.CardUIConfigMap = {
    [ITEM_QUALITY.LV1]: {
        border: "border-lv1",
        borderColor: new Color(74, 157, 143),
        // borderColor: new Color(51, 55, 63),
        color: new Color(74, 157, 143),
        background: new Color(26, 26, 26, 200),
        darkBackground: new Color(58, 58, 58)
    },
    [ITEM_QUALITY.LV2]: {
        border: "border-lv2",
        borderColor: new Color(63, 138, 216),
        color: new Color(106, 168, 236),
        // borderColor: new Color(79, 195, 247),
        // color: new Color(79, 195, 247),
        background: new Color(20, 35, 42, 200),
        darkBackground: new Color(59, 84, 100)
    },
    [ITEM_QUALITY.LV3]: {
        border: "border-lv3",
        borderColor: new Color(139, 92, 246),
        color: new Color(167, 139, 250),
        background: new Color(20, 14, 30, 200),
        darkBackground: new Color(75, 67, 89)
    },
    [ITEM_QUALITY.LV4]: {
        border: "border-lv4",
        borderColor: new Color(230, 180, 34),
        color: new Color(230, 180, 34),
        background: new Color(35, 30, 15, 200),
        darkBackground: new Color(102, 91, 57)
    }
}

export const COLOR = {
  NORMAL: "#F5F5F5",
//   SUCCESS: "#67C23A",
  SUCCESS: "#4a9d8f",
  DANGER: "#F56C6C"
}
