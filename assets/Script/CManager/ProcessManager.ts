import { _decorator, Component, Node, Prefab, Vec3, tween, v3, find, Sprite, UITransform, size, input, Input, EventKeyboard, KeyCode, Director, Game, game } from 'cc';
import OBT_UIManager from '../Manager/OBT_UIManager';
import MapManager from '../CManager/MapManager';
import CHRManager from '../CManager/CHRManager';
// import OBT from '../../OBT';
import EMYManager from '../CManager/EMYManager';
import GUI_GamePlayManager from '../CManager/GUI_GamePlayManager';
import OBT from '../OBT';
import { GAME_NODE, GameConfigInfo, GamePlayEvent, ItemInfo } from '../Common/Namespace';
import DBManager from './DBManager';
import DropItemManager from './DropItemManager';
import SaveCtrl from './Class/SaveCtrl';
import ItemsManager from './ItemsManager';
import BulletManager from './BulletManager';
import RealTimeEventManager from './RealTimeEventManager';
import DamageManager from './DamageManager';
import GUI_PopupManager from './GUI_PopupManager';
import GUI_TooltipsManager from './GUI_TooltipsManager';
import DifficultyManager from './DifficultyManager';
import WeaponManager from './WeaponManager';
import WarCoreManager from './WarCoreManager';
import { MODULE_TYPE } from '../Manager/OBT_ModuleManager';
const { ccclass, property } = _decorator;

const CORE_SELECT_TIME: number = 5555;
const CORE_UPGRADE_TIME: number = 5555;
const LEVEL_UP_TIME: number = 5555;
const PREPARE_TIME: number = 5555;
const CHEST_OPEN_TIME: number = 5555;

/**
 * Game流程管理控制
 */
export default class ProcessManager extends OBT_UIManager {
    static instance: ProcessManager = null;
    public rootNode: Node = find("Canvas/GamePlay/GamePlay");

    public uiRootNode: Node;
    public particleRootNode: Node;
    public unitRootNode: Node;
    public mapRootNode: Node;

    // 当前节点 战斗中-升级中-备战中
    public gameNode: GAME_NODE;

    public gameConfig: GameConfigInfo.GameConfig;
    public waveRole: GameConfigInfo.WaveRole;

    public saveCtrl: SaveCtrl;

    // 持续时间
    private _duration: number = 0;
    private _tinyCd: number = 0;

    // 核心选择持续时间
    private _coreSelectDuration: number = CORE_SELECT_TIME;
    private _coreSelectSecond: number = 0;

    // 核心升级选择持续时间
    private _coreUpgradeDuration: number = CORE_UPGRADE_TIME;
    private _coreUpgradeSecond: number = 0;

    // 升级持续时间
    private _levelUpDuration: number = LEVEL_UP_TIME;
    private _levelUpSecond: number = 0;
    // 备战持续时间
    private _prepareDuration: number = PREPARE_TIME;
    private _prepareSecond: number = 0;

    // 开箱持续时间
    private _chestOpenDuration: number = CHEST_OPEN_TIME;
    private _chestOpenSecond: number = 0;

    start() {
        /**
         * ProcessManager
         * 初始化initRootNode：-> 将不会改变的节点、数据初始化(GUI、角色属性、地图)，只调用一次
         * 波次初始化initWave: -> 每一波都会改变的数据(刷怪Role、波次时间、预载节点)，每一波开始前调用
         */
    }

    protected onLoad(): void {
        if (!ProcessManager.instance) {
            ProcessManager.instance = this;
        } else {
            this.destroy();
            return;
        }
        this.gameConfig = DBManager.instance.getDBData("GameConfig");

        this.mapRootNode = this.mountEmptyNode({ nodeName: "MapRoot" })
        this.unitRootNode = this.mountEmptyNode({ nodeName: "UnitRoot" });
        this.particleRootNode = this.mountEmptyNode({ nodeName: "ParticleRoot" });
        this.uiRootNode = this.mountEmptyNode({ nodeName: "UIRoot" });

        OBT.instance.eventCenter.on(GamePlayEvent.GAME_PALY.LEVEL_UP_FINISH, this._finishLevelUp, this);
        OBT.instance.eventCenter.on(GamePlayEvent.GAME_PALY.PREPARE_FINISH, this._finishPrepare, this);
        OBT.instance.eventCenter.on(GamePlayEvent.GAME_PALY.CORE_SELECT_FINISH, this._finishCoreSelect, this);
        OBT.instance.eventCenter.on(GamePlayEvent.GAME_PALY.CORE_UPGRADE_FINISH, this._finishCoreUpgrade, this);
        OBT.instance.eventCenter.on(GamePlayEvent.GAME_PALY.CHEST_OPEN_FINISH, this._finishChestOpen, this);
        OBT.instance.eventCenter.on(GamePlayEvent.GAME_PALY.HP_CHANGE, this._checkGameOver, this);
        OBT.instance.eventCenter.on(GamePlayEvent.GAME_PALY.ELITE_ENEMY_CLEAN_OFF, this._checkGamePass, this);

        OBT.instance.eventCenter.on(GamePlayEvent.GAME_PALY.DROP_ITEM_RECOVER_FINISH, this._finishDropItemRecovery, this);

        input.on(Input.EventType.KEY_DOWN, this._keyDown, this);
    }

    private _keyDown(event: EventKeyboard) {
        if (event.keyCode == KeyCode.KEY_P) {
            this.pauseGame();
        }
        // if (event.keyCode == KeyCode.KEY_R) {
        //     Director.instance.resume();
        // }
    }

    protected initRootNode() {
        // 这里将各个管理的根节点挂载，避免层级问题
        this._initMapAndGUI();
        this._initOtherRootNode();
    }
    protected initSaveDoc(isNewGame: boolean) {
        this._initSave(isNewGame);
        CHRManager.instance.init(this.saveCtrl.save);
        WarCoreManager.instance.init(this.saveCtrl.save);
        ItemsManager.instance.init(this.saveCtrl.save);
        this.saveCtrl.isOldDoc = false;
    }

    private _initMapAndGUI() {
        MapManager.instance.initMap();
        CHRManager.instance.initCompass();
        GUI_GamePlayManager.instance.initGamePlayGUI();
        GUI_GamePlayManager.instance.initPrepareGUI();
        GUI_GamePlayManager.instance.initSettleRootNode();
        GUI_GamePlayManager.instance.initPauseGUI();
        GUI_PopupManager.instance.initRootNode();
        GUI_TooltipsManager.instance.initRootNode();
        CHRManager.instance.loadCHR();
        WarCoreManager.instance.setWarCoreRootNode(CHRManager.instance.chrNode);
    }
    private _initSave(isNewGame: boolean) {
        // saveCtrl用普通类实现
        this.saveCtrl = new SaveCtrl();
        this.saveCtrl.initSave(isNewGame);
        if (this.saveCtrl.save.wave > 1) {
            this.saveCtrl.isOldDoc = true;
            const currentWave: number = this.saveCtrl.save.wave;
            this.waveRole = this.gameConfig.waves[currentWave - 1];
        }
    }
    private _initOtherRootNode() {
        WeaponManager.instance.initRootNode();
        EMYManager.instance.initRootNode();
        BulletManager.instance.initRootNode();
        DropItemManager.instance.initRootNode();
        DamageManager.instance.initRootNode();
        // OBT.instance.printStructure()
    }

    public pauseGame() {
        if (Director.instance.isPaused()) {
            return;
        }
        GUI_GamePlayManager.instance.showPauseGUI();
        Director.instance.pause();
    }
    public resumeGame() {
        if (!Director.instance.isPaused()) {
            return;
        }
        GUI_GamePlayManager.instance.hidePauseGUI();
        Director.instance.resume();
    }
    public returnMenu() {
        // game.restart();
        OBT.instance.moduleManager.enterModule(MODULE_TYPE.START_MENU);
    }

    // 最开始
    public startGame(isNewGame: boolean): void {
        this.initRootNode();
        this.initSaveDoc(isNewGame);
        DifficultyManager.instance.initDifficultyLevel(this.saveCtrl.save.difficulty);

        MapManager.instance.showMap();
        CHRManager.instance.showCHR();

        // 当有旧存档时并且波次大于1时, 进入当前波次的准备界面而不是直接进入战斗
        // 存档还需存储当前波次商店的道具
        if (this.saveCtrl.save && this.saveCtrl.save.wave > 0 && !this.saveCtrl.isNewGame) {
            this.gameNode = GAME_NODE.PREPARE;
            // this.scheduleOnce(() => {
                this._nextStep();
            // }, 0.5)
        } else {
            this._loadWave();
        }
    }

    // 重新开始游戏
    public restartGame() {
        this.startGame(true);
    }

    private _nextWave() {
        this.saveCtrl.save.wave++;
        this._loadWave();
    }

    private _loadWave() {
        // 加载当前波次配置
        const currentWave: number = this.saveCtrl.save.wave;
        this.waveRole = this.gameConfig.waves[currentWave - 1];

        // 预加载节点
        EMYManager.instance.preloadNode();
        DropItemManager.instance.preloadNode();
        BulletManager.instance.preloadNode();

        // 角色归位
        CHRManager.instance.resetCHRPosition();
        
        // 设置波次时间
        if (this.isOnPlaying()) {
            console.log("战斗中不可设置波次时间");
            return;
        }
        let duration: number = this.waveRole.duration;
        this._duration = Math.floor(duration);
        OBT.instance.eventCenter.emit(GamePlayEvent.GAME_PALY.TIME_INIT, this._duration);

        // 设置敌人刷新规则, 道具掉落概率
        EMYManager.instance.setSpawnRole();
        DropItemManager.instance.initRateMap();

        GUI_GamePlayManager.instance.removeGameOverGUI();

        // 显示操作UI, 进入战斗
        GUI_GamePlayManager.instance.showGamePlayGUI();
        CHRManager.instance.showCompass();
        this.gameNode = GAME_NODE.FIGHTING;
        OBT.instance.eventCenter.emit(GamePlayEvent.GAME_PALY.FIGHT_START, this._duration);

        RealTimeEventManager.instance.onEnterWave();
    }

    public getFixedDropTrophy(enemyType: string): ItemInfo.TROPHY_TYPE {
        let trophyConfig: GameConfigInfo.TrophyConfig = this.waveRole.trophy_config;
        if (trophyConfig) {
            return trophyConfig[enemyType];
        }
        return null;
    }

    // 是否处于战斗中
    public isOnPlaying() {
        return this.gameNode === GAME_NODE.FIGHTING;
    }
    private _passWave() {
        this.gameNode = GAME_NODE.PASS_FIGHT;
        CHRManager.instance.hideCompass();
        OBT.instance.eventCenter.emit(GamePlayEvent.GAME_PALY.FIGHT_PASS);
        RealTimeEventManager.instance.onPassWave();
        RealTimeEventManager.instance.onExitWave();
        EMYManager.instance.removeAllEnemy();
        DropItemManager.instance.resRecovery();
    }
    private _clearAllUnit() {
        CHRManager.instance.hideCompass();
        EMYManager.instance.removeAllEnemy();
        DropItemManager.instance.resClear();
        CHRManager.instance.die();
    }
    private _finishDropItemRecovery() {
        this.scheduleOnce(() => {
            this._setGameNode();
            this._nextStep();
        }, 1)
    }
    private _finishLevelUp() {
        this.gameNode = GAME_NODE.PASS_LEVEL_UP;
        this.scheduleOnce(() => {
            this._setGameNode();
            this._nextStep();
        }, 0.5)
    }
    private _finishPrepare() {
        this.gameNode = GAME_NODE.PASS_PREPARE;
        GUI_GamePlayManager.instance.hidePrepareGUI();
        this._nextStep();
    }
    private _finishCoreSelect() {
        this.gameNode = GAME_NODE.PASS_FIGHT;
        this.scheduleOnce(() => {
            this._setGameNode();
            this._nextStep();
        }, 0.5)
    }
    // TODO: 在读档时会强制调用这个方法，需要优化
    private _finishCoreUpgrade() {
        this.gameNode = GAME_NODE.PASS_FIGHT;
        this.scheduleOnce(() => {
            this._setGameNode();
            this._nextStep();
        }, 0.5)
    }
    private _finishChestOpen() {
        this.gameNode = GAME_NODE.PASS_FIGHT;
        this.scheduleOnce(() => {
            this._setGameNode();
            this._nextStep();
        }, 0.5)
    }
    // 根据当前过渡节点，设置下一节点
    private _setGameNode() {
        let currentGameNode: GAME_NODE = this.gameNode;
        switch (currentGameNode) {
            case GAME_NODE.PASS_FIGHT: {
                // 判断有无战利品掉落
                let trophy: ItemInfo.TROPHY_TYPE = ItemsManager.instance.getNextTrophy();
                if (trophy) {
                    // TODO: 判断第一个战利品是什么类型, 如果是核心, 走核心选择流程, 否则走开箱流程
                    switch (trophy) {
                        case ItemInfo.TROPHY_TYPE.CORE: {
                            this.gameNode = GAME_NODE.CORE_SELECT;
                        } break;
                        case ItemInfo.TROPHY_TYPE.CORE_UPGRADE: {
                            this.gameNode = GAME_NODE.CORE_UPGRADE;
                        } break;
                        case ItemInfo.TROPHY_TYPE.CHEST: {
                            this.gameNode = GAME_NODE.CHEST_OPEN;
                        } break;
                    }
                } else {
                    // TODO: 与下面升级判断同代码，需要优化
                    let levelUpCnt: number = CHRManager.instance.getLevelUpCnt();
                    if (levelUpCnt) {
                        this.gameNode = GAME_NODE.LEVEL_UP;
                    } else {
                        this.gameNode = GAME_NODE.PREPARE;
                    }
                }
            } break;
            case GAME_NODE.PASS_LEVEL_UP: {
                let levelUpCnt: number = CHRManager.instance.getLevelUpCnt();
                if (levelUpCnt) {
                    this.gameNode = GAME_NODE.LEVEL_UP;
                } else {
                    this.gameNode = GAME_NODE.PREPARE;
                }
            } break;
            case GAME_NODE.PASS_PREPARE: {
                // this.gameNode = GAME_NODE.FIGHTING;
            } break;
        }
    }
    // private _passLevelUp() {
    //     this.gameNode = GAME_NODE.PASS_LEVEL_UP;

    //     // TODO: 升级界面隐出效果
    //     this.scheduleOnce(() => {
    //         GUI_GamePlayManager.instance.hideLevelUpGUI();
    //         this.gameNode = GAME_NODE.PREPARE;
    //         this._nextStep();
    //     }, 1)
    // }
    private _nextStep() {
        switch (this.gameNode) {
            case GAME_NODE.CORE_SELECT: {
                // console.log('进入核心选择流程');
                GUI_GamePlayManager.instance.showCoreSelectGUI();
                this._coreSelectDuration = CORE_SELECT_TIME;
                OBT.instance.eventCenter.emit(GamePlayEvent.GAME_PALY.CORE_SELECT_TIME_INIT, this._coreSelectDuration);
            } break;
            case GAME_NODE.CORE_UPGRADE: {
                console.log('进入核心升级流程');
                GUI_GamePlayManager.instance.showCoreUpgradeGUI();

                this._coreUpgradeDuration = CORE_UPGRADE_TIME;
                OBT.instance.eventCenter.emit(GamePlayEvent.GAME_PALY.CORE_UPGRADE_TIME_INIT, this._coreUpgradeDuration);
                // TODO: do sth
            } break;
            case GAME_NODE.CHEST_OPEN: {
                GUI_GamePlayManager.instance.showChestOpenGUI();
                console.log('进入开箱流程')

                this._chestOpenDuration = CHEST_OPEN_TIME;
                OBT.instance.eventCenter.emit(GamePlayEvent.GAME_PALY.CHEST_OPEN_TIME_INIT, this._chestOpenDuration);
            } break;
            case GAME_NODE.LEVEL_UP: {
                CHRManager.instance.propCtx.refreshPreUpgradeList(true);
                GUI_GamePlayManager.instance.showLevelUpGUI();
                this._levelUpDuration = LEVEL_UP_TIME;
                OBT.instance.eventCenter.emit(GamePlayEvent.GAME_PALY.LEVEL_UP_TIME_INIT, this._levelUpDuration);
            } break;
            case GAME_NODE.PREPARE: {
                GUI_GamePlayManager.instance.hideGamePlayGUI();
                ItemsManager.instance.refreshStoreList(true);
                // 存档
                this.saveCtrl.saveGame();
                GUI_GamePlayManager.instance.showPrepareGUI();
                this._prepareDuration = PREPARE_TIME;
                OBT.instance.eventCenter.emit(GamePlayEvent.GAME_PALY.PREPARE_TIME_INIT, this._prepareDuration);
            } break;
            case GAME_NODE.PASS_PREPARE: {
                // temp 临时置为 GAME_NODE.PASS_LEVEL_UP，可以使流程暂停
                // this.gameNode = GAME_NODE.PASS_LEVEL_UP
                // console.log('进入下一波，第一阶段结束')
                this._nextWave();
            } break;
        }
    }
    private _prepareTimeout() {
        this._finishPrepare();
    }
    private _checkGameOver(hp: number) {
        if (hp > 0) {
            return;
        }
        OBT.instance.eventCenter.emit(GamePlayEvent.GAME_PALY.GAME_OVER);
        RealTimeEventManager.instance.onExitWave();
        this.gameNode = GAME_NODE.GAME_OVER;
        this._clearAllUnit();

        this.saveCtrl.removeStorageSave();

        this.scheduleOnce(() => {
            GUI_GamePlayManager.instance.hideGamePlayGUI();
            GUI_GamePlayManager.instance.showSettleGUI();
        }, 1);
    }
    private _checkGamePass() {
        if (this.waveRole.final_wave) {
            OBT.instance.eventCenter.emit(GamePlayEvent.GAME_PALY.FIGHT_PASS);
            RealTimeEventManager.instance.onExitWave();
            this.gameNode = GAME_NODE.VICTORY;

            this.saveCtrl.removeStorageSave();

            this.scheduleOnce(() => {
                this._clearAllUnit();
                GUI_GamePlayManager.instance.hideGamePlayGUI();
                GUI_GamePlayManager.instance.showSettleGUI();
            }, 1);
        }
    }

    protected onDestroy(): void {
        OBT.instance.eventCenter.off(GamePlayEvent.GAME_PALY.LEVEL_UP_FINISH, this._finishLevelUp, this);
        OBT.instance.eventCenter.off(GamePlayEvent.GAME_PALY.PREPARE_FINISH, this._finishPrepare, this);
        OBT.instance.eventCenter.off(GamePlayEvent.GAME_PALY.CORE_SELECT_FINISH, this._finishCoreSelect, this);
        OBT.instance.eventCenter.off(GamePlayEvent.GAME_PALY.CORE_UPGRADE_FINISH, this._finishCoreUpgrade, this);
        OBT.instance.eventCenter.off(GamePlayEvent.GAME_PALY.CHEST_OPEN_FINISH, this._finishChestOpen, this);
        OBT.instance.eventCenter.off(GamePlayEvent.GAME_PALY.HP_CHANGE, this._checkGameOver, this);
        OBT.instance.eventCenter.off(GamePlayEvent.GAME_PALY.ELITE_ENEMY_CLEAN_OFF, this._checkGamePass, this);

        OBT.instance.eventCenter.off(GamePlayEvent.GAME_PALY.DROP_ITEM_RECOVER_FINISH, this._finishDropItemRecovery, this);

        this.saveCtrl.onDestory();
        this.saveCtrl = null;
        ProcessManager.instance = null;
    }

    update(dt: number) {
        switch (this.gameNode) {
            case GAME_NODE.FIGHTING: {
                this._tinyCd += dt;
                if (this._tinyCd >= 0.1) {
                    this._tinyCd -= 0.1;
                    this._duration = Number((this._duration - 0.1).toFixed(1));
                    OBT.instance.eventCenter.emit(GamePlayEvent.GAME_PALY.TIME_REDUCE_TINY, this._duration);
                    if (this._duration % 1 === 0) {
                        OBT.instance.eventCenter.emit(GamePlayEvent.GAME_PALY.TIME_REDUCE, this._duration);
                        if (this._duration <= 0) {
                            this._passWave();
                        }
                    }
                }
                RealTimeEventManager.instance.onUpdate(dt);
            } break;
            case GAME_NODE.CORE_SELECT: {
                if (this._coreSelectDuration <= 0) {
                    return;
                }

                this._coreSelectSecond += dt;
                if (this._coreSelectSecond >= 1) {
                    this._coreSelectSecond -= 1;
                    
                    this._coreSelectDuration -= 1;
                    if (this._coreSelectDuration === 5) {
                        OBT.instance.eventCenter.emit(GamePlayEvent.GAME_PALY.CORE_SELECT_DEAD_TIME);
                    }

                    OBT.instance.eventCenter.emit(GamePlayEvent.GAME_PALY.CORE_SELECT_TIME_REDUCE, this._coreSelectDuration);

                    if (this._coreSelectDuration <= 0) {
                        OBT.instance.eventCenter.emit(GamePlayEvent.GAME_PALY.CORE_SELECT_TIMEOUT);
                    }
                }
            } break;
            case GAME_NODE.CORE_UPGRADE: {
                if (this._coreUpgradeDuration <= 0) {
                    return;
                }

                this._coreUpgradeSecond += dt;
                if (this._coreUpgradeSecond >= 1) {
                    this._coreUpgradeSecond -= 1;
                    
                    this._coreUpgradeDuration -= 1;
                    if (this._coreUpgradeDuration === 5) {
                        OBT.instance.eventCenter.emit(GamePlayEvent.GAME_PALY.CORE_UPGRADE_DEAD_TIME);
                    }

                    OBT.instance.eventCenter.emit(GamePlayEvent.GAME_PALY.CORE_UPGRADE_TIME_REDUCE, this._coreUpgradeDuration);

                    if (this._coreUpgradeDuration <= 0) {
                        OBT.instance.eventCenter.emit(GamePlayEvent.GAME_PALY.CORE_UPGRADE_TIMEOUT);
                    }
                }
            } break;
            case GAME_NODE.CHEST_OPEN: {
                if (this._chestOpenDuration <= 0) {
                    return;
                }

                this._chestOpenSecond += dt;
                if (this._chestOpenSecond >= 1) {
                    this._chestOpenSecond -= 1;

                    this._chestOpenDuration -= 1;
                    if (this._chestOpenDuration === 5) {
                        OBT.instance.eventCenter.emit(GamePlayEvent.GAME_PALY.CHEST_OPEN_DEAD_TIME);
                    }

                    OBT.instance.eventCenter.emit(GamePlayEvent.GAME_PALY.CHEST_OPEN_TIME_REDUCE, this._chestOpenDuration);

                    if (this._chestOpenDuration <= 0) {
                        OBT.instance.eventCenter.emit(GamePlayEvent.GAME_PALY.CHEST_OPEN_TIMEOUT);
                    }
                }
            } break;
            case GAME_NODE.LEVEL_UP: {
                if (this._levelUpDuration <= 0) {
                    return;
                }

                this._levelUpSecond += dt;
                if (this._levelUpSecond >= 1) {
                    this._levelUpSecond -= 1;
                    
                    this._levelUpDuration -= 1;
                    if (this._levelUpDuration === 5) {
                        OBT.instance.eventCenter.emit(GamePlayEvent.GAME_PALY.LEVEL_UP_DEAD_TIME);
                    }

                    OBT.instance.eventCenter.emit(GamePlayEvent.GAME_PALY.LEVEL_UP_TIME_REDUCE, this._levelUpDuration);

                    if (this._levelUpDuration <= 0) {
                        OBT.instance.eventCenter.emit(GamePlayEvent.GAME_PALY.LEVEL_UP_TIMEOUT);
                    }
                    // if (this._levelUpDuration <= 0) {
                    //     this._passLevelUp();
                    // }
                }
            } break;
            case GAME_NODE.PREPARE: {
                if (this._prepareDuration <= 0) {
                    return;
                }

                this._prepareSecond += dt;
                if (this._prepareSecond >= 1) {
                    this._prepareSecond -= 1;

                    this._prepareDuration -= 1;
                    if (this._prepareDuration === 5) {
                        OBT.instance.eventCenter.emit(GamePlayEvent.GAME_PALY.PREPARE_DEAD_TIME);
                    }

                    OBT.instance.eventCenter.emit(GamePlayEvent.GAME_PALY.PREPARE_TIME_REDUCE, this._prepareDuration);

                    if (this._prepareDuration <= 0) {
                        // OBT.instance.eventCenter.emit(GamePlayEvent.GAME_PALY.PREPARE_TIMEOUT);
                        this._prepareTimeout();
                    }
                }
            } break;
        }
    }
}

