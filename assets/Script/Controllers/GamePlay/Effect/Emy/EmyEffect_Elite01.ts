import { _decorator, v3, Vec3 } from "cc";
import { EmyEffect } from "./EmyEffect";
import { Point } from "db://assets/Script/Common/Namespace";
import EMYManager from "db://assets/Script/CManager/EMYManager";
const { ccclass, property } = _decorator;

@ccclass('EmyEffect_Elite01')
export class EmyEffect_Elite01 extends EmyEffect {
    protected spriteNodePaths: string[] = ["Shell", "Inner", "Core", "Core2"];
    protected flashSpriteNodePaths: string[] = ["Shell", "Inner", "Core2"];

    public breakShell() {
        this.animationComps["Shell"].play("Break");

        let curPosition: Vec3 = this.ref.node.position;
        let shellBreakPoints: Vec3[] = [];

        let shellPoints: Point[] = <Point[]>this.ref.props.broken_point[0];
        shellPoints.forEach((point: Point) => {
            let relPoint: Vec3 = v3(point[0], point[1], 0).add(curPosition);
            shellBreakPoints.push(relPoint);
        });

        EMYManager.instance.particleCtrl.createGroupDieParticle(shellBreakPoints, 2);
        this.spriteNodes[0].active = false;
        this.flashSpriteNodePaths = ["Inner"];
    }

    public breakCore() {
        let curPosition: Vec3 = this.ref.node.position;
        let coreBreakPoints: Vec3[] = [];

        let corePoints: Point[] = <Point[]>this.ref.props.broken_point[1];
        corePoints.forEach((point: Point) => {
            let relPoint: Vec3 = v3(point[0], point[1], 0).add(curPosition);
            coreBreakPoints.push(relPoint);
        });

        EMYManager.instance.particleCtrl.createGroupDieParticle(coreBreakPoints, 3);
    }
}
