import CHRManager from "../../../../CManager/CHRManager";
import { CHRInfo } from "../../../../Common/Namespace";
import ItemSpec from "../ItemSpec";

// 老旧吸尘器
export default class LJXCQ extends ItemSpec {
    protected val_1: number = 20;

    public getIntro(): string {
        let intro: string = this.props.intro;
        return intro.replace("o", this.val_1 + "");
    }

    public onUse(): void {
        let buffList: CHRInfo.Buff[] = [{ prop: "auto_pick_rate", value: this.val_1 }]
        CHRManager.instance.upgradePropByBuff(buffList);
    }
}
