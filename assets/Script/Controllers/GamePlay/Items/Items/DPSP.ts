import CHRManager from "../../../../CManager/CHRManager";
import { CHRInfo } from "../../../../Common/Namespace";
import ItemSpec from "../ItemSpec";

// 当铺算盘 - 增加道具回收价格35%
export default class DPSP extends ItemSpec {
    protected val_1: number = 35;

    public getIntro(): string {
        let intro: string = this.props.intro;
        return intro.replace("o", this.val_1 + "");
    }

    public onUse(): void {
        let buffList: CHRInfo.Buff[] = [{ prop: "recover_price_rate", value: this.val_1 }];
        CHRManager.instance.upgradePropByBuff(buffList);

        console.log(CHRManager.instance.propCtx.getPropRealValue("recover_price_rate"))
    }
}
