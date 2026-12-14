import CHRManager, { HP_STATUS } from "../../../../CManager/CHRManager";
import { CHRInfo } from "../../../../Common/Namespace";
import ItemSpec from "../ItemSpec";

// 热汤
export default class RTANG extends ItemSpec {
    protected val_1: number = 10;
    protected usedInWave: boolean = false;

    public getIntro(): string {
        let intro: string = this.props.intro;
        let propTxt: string = CHRManager.instance.propCtx.getPropInfo("hp_rec", "txt");
        return intro.replace("o", this.val_1 + "").replace("<hp_rec>", propTxt);
    }

    public onEnterWave(): void {
        this.usedInWave = false;
    }

    public onHpChange({ curHp, maxHp }) {
        if (this.usedInWave) {
            return;
        }
        if (curHp / maxHp < 0.5) {
            let buffList: CHRInfo.Buff[] = [{ prop: "hp_rec", value: this.val_1 }];
            CHRManager.instance.upgradePropByTempBuff(buffList, this.val_1 * 1000);
            this.usedInWave = true;
        }
    }
}
