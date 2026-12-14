import { _decorator, v3, Vec3 } from "cc";
import { EmyEffect } from "./EmyEffect";
import { Point } from "db://assets/Script/Common/Namespace";
import EMYManager from "db://assets/Script/CManager/EMYManager";
const { ccclass, property } = _decorator;

@ccclass('EmyEffect_Pacifist')
export class EmyEffect_Pacifist extends EmyEffect {
    protected spriteNodePaths: string[] = ["PicWrap/PIC01", "PicWrap/PIC02", "PicWrap/PIC03", "PicWrap/PIC04"];
}
