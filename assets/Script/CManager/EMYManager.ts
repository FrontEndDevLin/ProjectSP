import { _decorator, Component, find, Game, Node, Prefab, sp, v3, Vec3, Animation, NodePool, AnimationComponent } from 'cc';
const { ccclass, property } = _decorator;
import OBT_UIManager from '../Manager/OBT_UIManager';
import { DifficultyInfo, EMYInfo, GameConfigInfo, GamePlayEvent, PIXEL_UNIT, Point, SAFE_DISTANCE, SCREEN_HEIGHT, SCREEN_WIDTH } from '../Common/Namespace';
import { getFloatNumber, getRandomNumber, getSortMatrix } from '../Common/utils';
import OBT from '../OBT';
import ProcessManager from './ProcessManager';
import DBManager from './DBManager';
import { EmyParticleCtrl } from './Class/EmyParticleCtrl';
import { EmyBasic } from '../Controllers/GamePlay/EMY/EmyBasic';
import WeaponBasic from '../Controllers/GamePlay/Weapons/WeaponBasic';
import WeaponManager from './WeaponManager';
import { EmyBasic1 } from '../Controllers/GamePlay/EMY/EmyBasic1';
import DifficultyManager from './DifficultyManager';

export interface EnemyInfo {
    x?: number,
    y?: number,
    dis?: number,
    alive: number
}
interface EnemyMap {
    [nodeId: string]: EnemyInfo
}
interface EliteEmyStatus {
    [nodeId: string]: number 
}
interface EmyNodePoolMap {
    [emyId: string]: NodePool
}

export default class EMYManager extends OBT_UIManager {
    static instance: EMYManager = null;

    public abName: string = "GP";
    public rootNode: Node = find("Canvas/GamePlay/GamePlay");
    public enemyRootNode: Node = null;
    public alertRootNode: Node = null;

    private _waveRole: GameConfigInfo.WaveRole;

    public enemyData: EMYInfo.EMYDBData;

    public particleCtrl: EmyParticleCtrl;

    /**
     * enemyMap 敌人map表，每一帧更新坐标和是否存活，当敌人被消灭后，播放完阵亡动画后从表中移除
     */
    // 敌人唯一id
    private createCounter: number = 0;
    public enemyMap: EnemyMap = {};
    public eliteEnemyStatus: EliteEmyStatus = {};

    private _alertNodePool: NodePool = null;

    private _emyNodePoolMap: EmyNodePoolMap = {};

    protected onLoad(): void {
        if (!EMYManager.instance) {
            EMYManager.instance = this;
        } else {
            this.destroy();
            return;
        }
        console.log("Enemy Manager loaded");

        this.enemyData = DBManager.instance.getDBData("EMY");

        this.particleCtrl = new EmyParticleCtrl();

        this._alertNodePool = new NodePool();
    }

    start() {
        OBT.instance.eventCenter.on(GamePlayEvent.GAME_PALY.TIME_REDUCE_TINY, this._loadEnemy, this);
    }
    
    public preloadNode() {
        const preloadConfig: GameConfigInfo.PreloadConfig = ProcessManager.instance.waveRole.preload;
        this.preloadAlertNode(preloadConfig.alert);
        this.preloadEmyNode(preloadConfig.emy);
        this.particleCtrl.preloadParticle(preloadConfig.emy_particle);
    }

    public initRootNode() {
        if (!this.alertRootNode) {
            this.alertRootNode = this.mountEmptyNode({ nodeName: "AlertBox", parentNode: ProcessManager.instance.unitRootNode });
        }
        if (!this.enemyRootNode) {
            this.enemyRootNode = this.mountEmptyNode({ nodeName: "EnemyBox", parentNode: ProcessManager.instance.unitRootNode });
        }
        this.particleCtrl.initRootNode();
    }

    // config -> [{ type: "EMY01", count: 10 }, { type: "PEACE", count: 1 }]
    protected preloadEmyNode(configList: GameConfigInfo.EmyPreloadConfig[]) {
        for (let emyId in this._emyNodePoolMap) {
            this._emyNodePoolMap[emyId].clear();
        }
        this._emyNodePoolMap = {};

        configList.forEach(config => {
            let { emyId, count } = config;
            let enemyProps: EMYInfo.EMYProps = this.enemyData[emyId];
            let scriptName = enemyProps.script || "EmyBasic";
            if (!this._emyNodePoolMap[emyId]) {
                this._emyNodePoolMap[emyId] = new NodePool();
            }
            for (let i = 0; i < count; i++) {
                let enemyNode = this.loadPrefab({ prefabPath: `EMY/${emyId}`, scriptName });
                this._emyNodePoolMap[emyId].put(enemyNode);
            }
        })
    }
    public removeEmyNode(node: Node) {
        let type: string = node.name;
        this.enemyRootNode.removeChild(node);
        this._emyNodePoolMap[type].put(node);
    }

    protected preloadAlertNode(count: number) {
        this._alertNodePool.clear();
        for (let i = 0; i < count; i++) {
            let alertNode = this.loadPrefab({ prefabPath: `EMY/EmyAlert`, scriptName: "NONE" });
            this._alertNodePool.put(alertNode);
        }
    }
    public recoverAlertNode(node: Node) {
        this.alertRootNode.removeChild(node);
        this._alertNodePool.put(node);
    }

    public setSpawnRole(): boolean {
        this._waveRole = { ...ProcessManager.instance.waveRole };
        // 初始化spawned_count和next_spawn_time
        this._waveRole.spawn_roles.forEach((spawnRole: GameConfigInfo.EMYSpawnRole, i: number) => {
            spawnRole.spawn_once_time = spawnRole.spawn_once_time || 1;
            spawnRole.start_delay = spawnRole.start_delay || 0;
            spawnRole.spawn_duration = spawnRole.spawn_duration || 1;
            if (spawnRole.spawn_total) {
                spawnRole.spawn_count = Math.ceil(spawnRole.spawn_total / spawnRole.spawn_once_time);
            }
            spawnRole.spawned_count = 0;
            spawnRole.next_spawn_time = getFloatNumber(this._waveRole.duration - spawnRole.start_delay);

            let enemyProps: EMYInfo.EMYProps = this.enemyData[spawnRole.enemy_type];
            let { hp, code } = enemyProps;
            let emyGrowth: DifficultyInfo.EmyGrowth = DifficultyManager.instance.getEnemyGrowth(code);
            const { hp_growth = 0 } = emyGrowth;
            let c_hp: number = Math.round(hp + hp * hp_growth * (this._waveRole.wave - 1));
            // let c_hp: number = hp;
            // let c_dmg: number = 0
            // let c_spec_dmg: number = 0
            // if (dmg) {
            //     c_dmg = Math.round(dmg + dmg * dmg_growth * (this._waveRole.wave - 1));
            // }
            // if (spec_dmg) {
            //     c_spec_dmg = Math.round(spec_dmg + spec_dmg * spec_dmg_growth * (this._waveRole.wave - 1));
            // }

            this.enemyData[spawnRole.enemy_type].c_hp = c_hp;
            // this.enemyData[spawnRole.enemy_type].c_dmg = c_dmg;
            // this.enemyData[spawnRole.enemy_type].c_spec_dmg = c_spec_dmg;
            this.enemyData[spawnRole.enemy_type].timeout_drop_trophy = spawnRole.timeout_drop_trophy;
        })
        return true;
    }

    /**
     * 
     * @param duration 剩余时间
     * @returns 
     */
    private _loadEnemy(duration: number) {
        // 利用spawned_count, next_spawn_time和duration来计算
        for (let spawnRole of this._waveRole.spawn_roles) {
            if (spawnRole.spwaned) {
                continue;
            }
            let isInfinite: boolean = typeof spawnRole.spawn_count !== "number";
            // 当没有设置spawn_count时，无限刷
            if (!isInfinite && spawnRole.spawned_count >= spawnRole.spawn_count) {
                spawnRole.spwaned = true;
                continue;
            }
            // 波次总时间 - 刷出延迟 - 剩余时间 > 该组生成持续时间时，表示持续时间已过
            if (this._waveRole.duration - spawnRole.start_delay - duration > spawnRole.spawn_duration) {
                spawnRole.spwaned = true;
                continue;
            }
            if (spawnRole.next_spawn_time < duration) {
                continue;
            }

            let isMoreThanMaxEmy: boolean = this._isMoreThanMaxEmy(spawnRole);

            if (!isMoreThanMaxEmy) {
                let canCreate: boolean = true;
                let relation: string = "normal";
                if (spawnRole.spawn_mode === "random") {
                    let rate: number = spawnRole.spawn_rate;
                    let num = getRandomNumber(1, 100);
                    // 命中，生成
                    if (num > rate * 100) {
                        canCreate = false;
                    } else {
                        // console.log('生成中立生物')
                        canCreate = true;
                    }
                    relation = "peace";
                }
    
                let createOptions: EMYInfo.CreateEMYParams = {
                    enemyType: spawnRole.enemy_type,
                    enemyCount: spawnRole.spawn_once_time,
                    spawnPattern: spawnRole.spawn_pattern,
                    spawnPoint: spawnRole.spawn_point,
                    batchMode: spawnRole.batch_mode,
                    relation
                }
    
                if (canCreate) {
                    this.createEnemy(createOptions);
                }
            }

            if (isInfinite || spawnRole.spawned_count + 1 <= spawnRole.spawn_count) {
                spawnRole.spawned_count++;
                const { start_delay, spawned_count, spawn_interval } = spawnRole;
                spawnRole.next_spawn_time = getFloatNumber(this._waveRole.duration - start_delay - spawned_count * spawn_interval, 1);
            } else {
                spawnRole.spwaned = false;
            }
        }
    }

    // 判断当前敌人数量是否超过最大同屏数
    private _isMoreThanMaxEmy(spawnRole: GameConfigInfo.EMYSpawnRole) {
        let res: boolean = false;
        let currentEmyCnt: number = this.getEnemyCount();

        switch (this._waveRole.wave_type) {
            case GameConfigInfo.WAVE_TYPE.NORMAL: {
                if (currentEmyCnt >= this._waveRole.max_emy) {
                    res = true;
                }
            } break;
            case GameConfigInfo.WAVE_TYPE.ELITE: {
                // 是否为普通敌人, 精英敌人不受最大同屏数影响
                if (!this._isEliteEnemy(spawnRole.enemy_type)) {
                    // 判断场上有无精英敌人, 有则拿 max_emy_elite_fight, 没有则拿 max_emy
                    let max_emy: number = this._waveRole.max_emy;
                    if (this._hasEliteEnemy()) {
                        max_emy = this._waveRole.max_emy_elite_fight;
                    }
                    if (currentEmyCnt >= max_emy) {
                        res = true;
                    }
                }
            } break;
        }

        return res;
    }

    private _isEliteEnemy(enemyType: string): boolean {
        return this._waveRole.wave_type === GameConfigInfo.WAVE_TYPE.ELITE && enemyType.indexOf('Elite') !== -1;
    }
    private _hasEliteEnemy(): boolean {
        return Object.keys(this.eliteEnemyStatus).length > 0;
    }

    /**
     * 创建一波敌人
     * @param type 敌人类型
     * @param count 生成的数量
     * @param pattern 生成位置方式
     * @param batchMode 批量生成模式
     */
    public createEnemy({ enemyType, enemyCount, spawnPattern, spawnPoint, batchMode = "normal", relation }: EMYInfo.CreateEMYParams) {
        // console.log(`生成${enemyCount}个${enemyType}类型的敌人, 生成位置方式为${pattern}, 批量生成模式为${batchMode}`);
        if (!ProcessManager.instance.isOnPlaying()) {
            return
        }

        switch (batchMode) {
            case "normal": {
                for (let i = 0; i < enemyCount; i++) {
                    this._createAnEnemy({ enemyType, spawnPattern, spawnPoint }, (i + 1) * 60);
                }
            } break;
            case "group": {
                if (enemyCount <= 0) {
                    return;
                }
                // 阵型中心 基于该坐标向四周发散
                let randomLoc: Vec3 = this._createRandomLoc(SAFE_DISTANCE * 1.6);
                // 阵型排版
                let sortMatrix: number[] = getSortMatrix(enemyCount);
                // 单位宽高
                let unitWidth: number = 40;
                let unitHalfWidth: number = unitWidth / 2;
                // 阵型宽高
                let martrixHalfWidth: number = sortMatrix[0] * unitWidth / 2;
                let martrixHalfHeight: number = sortMatrix.length * unitWidth / 2;
                let vecList: Vec3[] = [];
                // 先以左下角为原点, 减去一半的阵型宽高, 可实现以randomLoc为阵型中心
                let { x, y } = randomLoc;
                for (let i = 0; i < sortMatrix.length; i++) {
                    for (let j = 0; j < sortMatrix[i]; j++) {
                        vecList.push(v3(x + unitWidth * j - martrixHalfWidth + unitHalfWidth, y + unitWidth * i - martrixHalfHeight + unitHalfWidth));
                    }
                }
                // 阵型坐标随机偏移
                vecList.forEach((vec: Vec3, i: number) => {
                    let { x, y } = vec;
                    vec.x = getRandomNumber(x - 10, x + 10);
                    vec.y = getRandomNumber(y - 10, y + 10);

                    this._createAnEnemy({ enemyType, spawnPattern: "fixed", spawnPoint: [vec.x, vec.y] }, (i + 1) * 20);
                });
            } break;
        }
    }
    private _createAnEnemy({ enemyType, spawnPattern, spawnPoint }: EMYInfo.CreateAnEnemyParams, delay: number = 0) {
        let loc: Vec3 = this._createEnemyLoc(spawnPattern, spawnPoint);
        // 生成警告标志
        let alertNode = this._alertNodePool.get();
        if (!alertNode) {
            alertNode = this.loadPrefab({ prefabPath: `EMY/EmyAlert`, scriptName: "NONE" });
        }
        alertNode.angle = getRandomNumber(0, 360);
        let { x, y } = loc;
        alertNode.setPosition(v3(x, y));
        let alertAnimation: AnimationComponent = alertNode.getComponent(Animation);
        setTimeout(() => {
            if (ProcessManager.instance.isOnPlaying()) {
                this.mountNode({ node: alertNode, parentNode: this.alertRootNode });
                alertAnimation.play("emy_alert");
            }
        }, delay);

        let enemyProps: EMYInfo.EMYProps = this.enemyData[enemyType];
        let isEliteEnemy: boolean = this._isEliteEnemy(enemyType);
        let scriptName: string = enemyProps.script || "EmyBasic1";
        let enemyNode = this._emyNodePoolMap[enemyType].get();
        if (!enemyNode) {
            enemyNode = this.loadPrefab({ prefabPath: `EMY/${enemyType}`, scriptName });
        }
        let enemy: EmyBasic1 = enemyNode.getComponent(EmyBasic1);
        this.createCounter++;
        let nodeId: string = `${this.createCounter}`;
        enemy.init(enemyProps, nodeId);
        enemyNode.setPosition(v3(x, y));

        alertAnimation.once(Animation.EventType.FINISHED, () => {
            this.recoverAlertNode(alertNode);
            if (ProcessManager.instance.isOnPlaying()) {
                this.enemyMap[nodeId] = { x, y, dis: 0, alive: 1 };
                if (isEliteEnemy) {
                    this.eliteEnemyStatus[nodeId] = 1;
                }
                this.mountNode({ node: enemyNode, parentNode: this.enemyRootNode });
            }
        })
    }
    private _createEnemyLoc(pattern: string, spawnPoint?: Point): Vec3 {
        let vec: Vec3 = v3(0, 0, 0);
        switch (pattern) {
            case "random": {
                vec = this._createRandomLoc();
            } break;
            case "fixed": {
                vec = v3(spawnPoint[0], spawnPoint[1], 0);
            } break;
        }
        return vec;
    }

    private _createRandomLoc(distance?: number) {
        let x = SCREEN_WIDTH / 2;
        let y = SCREEN_HEIGHT / 2;

        let locX = getRandomNumber(-x, x);
        let locY = getRandomNumber(-y, y);
        // let characterLoc: Vec3 = CharacterManager.instance.getCharacterLoc();
        let characterLoc: Vec3 = v3(0, 0);
        let dis = Math.sqrt(Math.pow(locX - characterLoc.x, 2) + Math.pow(locY - characterLoc.y, 2));
        // 生成一个随机坐标，判断是否与角色距离过近，如果过近重新生成
        distance = distance || SAFE_DISTANCE;
        if (dis < distance) {
            return this._createRandomLoc();
        }
        return v3(locX, locY);
    }

    public updateEnemy(nodeId: string, enemyInfo: EnemyInfo) {
        for (let k in enemyInfo) {
            if (!this.enemyMap[nodeId]) {
                continue;
            }
            this.enemyMap[nodeId][k] = enemyInfo[k];
        }
    }
    public removeEnemy(nodeId: string) {
        delete this.enemyMap[nodeId];
        if (this.eliteEnemyStatus[nodeId]) {
            delete this.eliteEnemyStatus[nodeId];

            if (!this._hasEliteEnemy()) {
                OBT.instance.eventCenter.emit(GamePlayEvent.GAME_PALY.ELITE_ENEMY_CLEAN_OFF);
            }
        }
    }
    // 移除enemyRootNode下所有节点
    public removeAllEnemy() {
        const nodeList: Node[] = this.enemyRootNode.children;
        nodeList.forEach(node => {
            node.OBT_param2.runAway();
        });
        this.enemyMap = {};
        this.eliteEnemyStatus = {};
    }
    public getNearestEnemy(nodeIdList: string[]): EnemyInfo {
        let min: number = 0;
        let target: string = null;
        for (let nodeId in nodeIdList) {
            if (!this.enemyMap[nodeId]) {
                continue;
            }
            let dis = this.enemyMap[nodeId].dis;
            if (!target) {
                min = dis;
                target = nodeId;
            } else {
                if (dis < min) {
                    min = dis;
                    target = nodeId;
                }
            }
        }
        return this.enemyMap[target];
    }

    public getEnemyCount() {
        return Object.keys(this.enemyMap).length + this.alertRootNode.children.length;
    }

    public getEnemyDamage(enemyType: string, isSpec?: boolean): number {
        console.log('getEnemyDamage 方法作废');
        // return isSpec ? (this.enemyData[enemyType].c_spec_dmg || 0) : this.enemyData[enemyType].c_dmg;
        return 0;
    }

    protected onDestroy(): void {
        this.particleCtrl.onDestory();
        this.particleCtrl = null;
        OBT.instance.eventCenter.off(GamePlayEvent.GAME_PALY.TIME_REDUCE_TINY, this._loadEnemy, this);
        EMYManager.instance = null;
    }

    update(deltaTime: number) {
        
    }
}

