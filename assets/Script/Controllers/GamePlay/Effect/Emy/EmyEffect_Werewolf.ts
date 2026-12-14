import { _decorator, v3, Vec3 } from "cc";
import { EmyEffect } from "./EmyEffect";
import { Point } from "db://assets/Script/Common/Namespace";
import EMYManager from "db://assets/Script/CManager/EMYManager";
const { ccclass, property } = _decorator;

@ccclass('EmyEffect_Werewolf')
export class EmyEffect_Werewolf extends EmyEffect {
    protected spriteNodePaths: string[] = ["PIC/PIC01", "PIC/PIC02"];
    protected flashSpriteNodePaths: string[] = ["PIC/PIC01", "PIC/PIC02"];
}
