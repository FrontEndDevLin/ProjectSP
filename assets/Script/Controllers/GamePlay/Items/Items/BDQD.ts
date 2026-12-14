import CHRManager from "../../../../CManager/CHRManager";
import { CHRInfo } from "../../../../Common/Namespace";
import ItemSpec from "../ItemSpec";

// 补丁钱袋
export default class BDQD extends ItemSpec {
    protected val_1: number = 8;

    public getIntro(): string {
        let intro: string = this.props.intro;
        return intro.replace("o", this.val_1 + "");
    }

    public onUse(): void {
        let buffList: CHRInfo.Buff[] = [{ prop: "pick_rec_hp_rate", value: this.val_1 }]
        CHRManager.instance.upgradePropByBuff(buffList);
        console.log(CHRManager.instance.propCtx.getPropRealValue("pick_rec_hp_rate"))
    }
}
