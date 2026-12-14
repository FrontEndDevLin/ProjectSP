import CHRManager, { HP_STATUS } from "../../../../CManager/CHRManager";
import { CHRInfo } from "../../../../Common/Namespace";
import ItemSpec from "../ItemSpec";

// 存钱罐
export default class CQG extends ItemSpec {
    protected val_1: number = 20;

    public getIntro(): string {
        let intro: string = this.props.intro;
        return intro.replace("o", this.val_1 + "");
    }

    public onEnterWave(): void {
        console.log('存钱罐触发, 增加几何币');
        let currency: number = CHRManager.instance.currencyCtrl.getCurrency();
        let addCurrency: number = Math.floor(currency * this.val_1 / 100);
        if (addCurrency > 0) {
            CHRManager.instance.currencyCtrl.addCurrency(addCurrency);
        }
    }
}
