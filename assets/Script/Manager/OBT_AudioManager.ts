import { AudioClip, AudioSource, Node, sys } from "cc";
import OBT_UIManager from "./OBT_UIManager";
import OBT from "../OBT";
import DBManager from "../CManager/DBManager";

export enum AUDIO_TYPE {
    MUSIC = 0,
    EFFECT = 1
}

interface AudioOptions {
    path: string,
    type: AUDIO_TYPE,
    volume?: number,
    // bundle包名 Common/其他
    packageName?: string,
    clip?: AudioClip
}

interface AudioOptionsMap {
    [name: string]: AudioOptions;
}

export default class OBT_AudioManager extends OBT_UIManager {
    static instance: OBT_AudioManager = null;

    protected musicAudioSource: AudioSource = null;
    protected effectAudioSource: AudioSource = null;

    protected audioOptionsMap: AudioOptionsMap = {};

    private _enableEffectSound: boolean = true;
    protected effectStorageKey: string = "effectSound";

    protected onLoad() {
        if (!OBT_AudioManager.instance) {
            OBT_AudioManager.instance = this;
        } else {
            this.destroy();
            return;
        }

        this.init();
        this.audioOptionsMap = DBManager.instance.getDBData("Audio", true);
        this.preload();
    }

    protected init() {
        let audioRootNode: Node = new Node("OBT_Audio");
        let musicAudioNode: Node = new Node("MusicAudioNode");
        this.musicAudioSource = musicAudioNode.addComponent(AudioSource);
        let effectAudioNode: Node = new Node("EffectAudioNode");
        this.effectAudioSource = effectAudioNode.addComponent(AudioSource);

        audioRootNode.addChild(musicAudioNode);
        audioRootNode.addChild(effectAudioNode);

        OBT.instance.rootNode.addChild(audioRootNode);

        let effectStorageValue: string = sys.localStorage.getItem(this.effectStorageKey);
        if (effectStorageValue) {
            this._enableEffectSound = effectStorageValue === "1";
        }
    }

    public preload() {
        for (let name in this.audioOptionsMap) {
            let audioOptions = this.audioOptionsMap[name];
            if (audioOptions.clip) {
                continue;
            }
            audioOptions.packageName = audioOptions.packageName || "Common";
            let isCommon: boolean = audioOptions.packageName === "Common";
            audioOptions.clip = OBT.instance.resourceManager.getAudioAssets(audioOptions.path, isCommon);
        }
    }

    public setEnableEffectSound(enable: boolean) {
        this._enableEffectSound = enable;
        sys.localStorage.setItem(this.effectStorageKey, Number(enable).toString());
    }

    public playAudio(name: string) {
        if (!this._enableEffectSound) {
            return;
        }
        let audioOptions = this.audioOptionsMap[name];
        if (!audioOptions.clip) {
            console.log("[OBT_AudioManager]:playAudio:" + name + " clip not loaded");
            return;
        }
        if (audioOptions.type === AUDIO_TYPE.EFFECT) {
            this.effectAudioSource.playOneShot(audioOptions.clip, audioOptions.volume || 1);
        }
    }
}
