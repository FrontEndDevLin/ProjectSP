import { _decorator, SpriteComponent, Node, Animation, Color, Sprite } from "cc";
import { EmyBasic1 } from "../../EMY/EmyBasic1";
import { FLASH_TIME } from "../../../../Common/Namespace";
import OBT_Component from "db://assets/Script/OBT_Component";
const { ccclass, property } = _decorator;

/**
 * 敌人动效
 * yunocy
 */

interface AnimationEvent {
    context?: any;
    fn: Function;
}
interface AnimationEvnetMap {
    [eventName: string]: AnimationEvent[];
}

@ccclass('EmyEffect')
export class EmyEffect extends OBT_Component {
    protected ref: EmyBasic1;
    protected isInit: boolean = false;

    protected flashing: boolean = false;
    protected flashTime: number = FLASH_TIME;
    protected FLASH_COLOR: Color = new Color(255, 255, 255);
    protected NORMAL_COLOR: Color[] = [];

    public bodyAnimation: Animation;

    protected spriteNodePaths: string[] = ["PIC"];
    // spNodes节点下的图形组件spComps和动画组件aniComps, 三者一起初始化
    protected spriteNodes: Node[] = [];
    protected flashSpriteNodePaths: string[] = [];
    protected flashSpriteComps: SpriteComponent[] = [];
    protected animationComps: Animation[] = [];

    protected animationEventMap: AnimationEvnetMap = {};

    // 效果
    public init(emyRef: EmyBasic1) {
        this.ref = emyRef;
        this.initSprite();
    }

    // 初始化图形节点
    protected initSprite() {
        if (this.isInit) {
            return;
        }
        this.bodyAnimation = this.node.getComponent(Animation);

        this.updateAnimationSprite();
        this.updateFlashSprite();
    }

    protected updateAnimationSprite() {
        this.animationComps = [];
        this.spriteNodePaths.forEach((path: string, i: number) => {
            let spNode: Node = this.view(path);
            this.spriteNodes.push(spNode);
            let aniComp: Animation = spNode.getComponent(Animation);
            if (aniComp) {
                this.animationComps[path] = aniComp;
            }
        })
    }
    protected updateFlashSprite() {
        this.flashSpriteComps = [];
        this.flashSpriteNodePaths.forEach((path: string) => {
            let spNode: Node = this.view(path);
            // console.log(path)
            this.flashSpriteComps.push(spNode.getComponent(SpriteComponent));
            let normalColor: Color = spNode.getComponent(Sprite).color;
            this.NORMAL_COLOR.push(new Color(normalColor));
        })
    }

    public flash() {
        if (!this.flashing) {
            this.flashing = true;
            this.flashSprite();
        }
        // 重置闪烁时间
        this.flashTime = FLASH_TIME;
    }
    private _cancelFlash() {
        this.flashing = false;
        this.offFlashSprite();
    }
    private _checkFlash(dt) {
        if (this.flashing) {
            this.flashTime -= dt;
            if (this.flashTime <= 0) {
                this._cancelFlash();
            }
        }
    }

    // 闪烁图形, 可以重写
    protected flashSprite() {
        this.flashSpriteComps.forEach((spComp: SpriteComponent) => {
            spComp.color = this.FLASH_COLOR;
        })
    }
    protected offFlashSprite() {
        this.flashSpriteComps.forEach((spComp: SpriteComponent, i: number) => {
            spComp.color = this.NORMAL_COLOR[i];
        })
    }

    public playBodyAnimation(animName: string) {
        this.bodyAnimation.play(animName);
    }

    public animationEventFn(eventName: string) {
        this.runAnimationEvent(eventName);
    }
    public playDieEffect() {
        this.stopBodyAnimation();
        this.playBodyAnimation("Emy_die01");
    }
    public stopBodyAnimation() {
        this.bodyAnimation.stop();
    }

    // 注册动画事件
    public registerAnimationEvent(eventName: string, fn: Function, context?: any) {
        if (!this.animationEventMap[eventName]) {
            this.animationEventMap[eventName] = [];
        }
        for (let aniEvent of this.animationEventMap[eventName]) {
            if (aniEvent.fn === fn) {
                console.log('动画事件已注册');
                return;
            }
        }
        this.animationEventMap[eventName].push({ context, fn });
    }

    // 动画事件触发回调
    protected runAnimationEvent(eventName: string) {
        if (this.animationEventMap[eventName]) {
            this.animationEventMap[eventName].forEach((event: AnimationEvent) => {
                event.fn.call(event.context);
            })
        }
    }

    public runBehavior(dt: number) {
        this._checkFlash(dt);
    }
}
