/**
 * 资源管理器
 */

import { _decorator, Component, Node, assetManager, AssetManager, Asset, resources, Prefab, SpriteFrame, AudioClip } from 'cc';

interface LoadProgressListener {
    listener: (bundleName: string, finished: number, total: number) => void;
    thisArg: any;
}
interface ProgressInitListener {
    listener: (bundleName: string) => void;
    thisArg: any;
}

export default class OBT_ResourceManager {
    static instance: OBT_ResourceManager = null;

    constructor() {
        OBT_ResourceManager.instance = this;
    }

    private _commonBundleName: string = "Common";
    private _bundleName: string = "";

    private _rootPath: string = "AssetsPackages/";

    private _loadProgressListeners: LoadProgressListener[] = [];
    private _progressInitListeners: ProgressInitListener[] = [];

    public addLoadProgressListener(listener: (bundleName: string, finished: number, total: number) => void, thisArg: any) {
        this._loadProgressListeners.push({ listener, thisArg });
    }
    public addProgressInitListener(listener: (bundleName: string) => void, thisArg: any) {
        this._progressInitListeners.push({ listener, thisArg });
    }

    public async loadCommonBundle(): Promise<AssetManager.Bundle> {
        return await this.loadBundle(this._commonBundleName);
    }

    // 加载bundle包
    public async loadBundle(bundleName: string): Promise<AssetManager.Bundle> {
        if (this._bundleName !== bundleName || bundleName === this._commonBundleName) {
            this._progressInitListeners.forEach(listener => {
                listener.listener.call(listener.thisArg, bundleName);
            })
        }
        return new Promise(resolve => {
            assetManager.loadBundle(`${this._rootPath}/${bundleName}`, (err, bundle: AssetManager.Bundle) => {
                if (err) {
                    console.log("[OBT_ResourceManager]:loadBundle error");
                    console.log(err);
                    return
                }
                if (bundleName !== this._commonBundleName) {
                    this._bundleName = bundleName;
                }

                // 加载bundle包里的资源
                bundle.loadDir("/", (finished: number, total: number) => {
                    // console.log("loadDir progress", finished, total);
                    this._loadProgressListeners.forEach(listener => {
                        listener.listener.call(listener.thisArg, bundleName, finished, total);
                    })
                }, (err: Error | null, data: Asset[]) => {
                    if (err) {
                        console.log("[OBT_ResourceManager]:bundle.loadDir error");
                        console.log(err)
                        return
                    }
                    resolve(bundle)
                })

                // bundle.loadDir("/", (err: Error | null, data: AssetManager.RequestItem[]) => {
                    
                // })
            })
        })
    }
    // 获取通用资源
    public getCommonAssets(assetPath: string, assetFolder? :string): Asset {
        let bundle = assetManager.getBundle(this._commonBundleName);
        if (!bundle) {
            console.log("[OBT_ReourcesManager]:getCommonAssets:" + this._commonBundleName + " bundle not loaded");
            return;
        }
        if (!assetFolder) {
            assetFolder = 'Prefabs'
        }
        return bundle.get(`${assetFolder}/${assetPath}`);
    }
    // 获取资源
    public getAssets(assetPath: string, assetFolder?: string): Asset {
        let bundle = assetManager.getBundle(this._bundleName);
        if (!bundle) {
            console.log("[OBT_ReourcesManager]:getAssets:" + this._bundleName + " bundle not loaded");
            return;
        }
        if (!assetFolder) {
            assetFolder = 'Prefabs'
        }
        return bundle.get(`${assetFolder}/${assetPath}`);
    }
    // 获取预设体
    public getPrefabAssets(prefabPath: string) {
        return this.getAssets(prefabPath);
    }
    // 获取JSON Assets
    public getJSONAssets(assetPath: string, isCommon: boolean = false) {
        if (isCommon) {
            return this.getCommonAssets(assetPath, "Data");
        } else {
            return this.getAssets(assetPath, "Data");
        }
    }
    // 获取图片资源
    public getSpriteFrameAssets(assetsPath: string): SpriteFrame {
        return this.getAssets(`${assetsPath}/spriteFrame`, "Materials") as SpriteFrame
    }
    // 获取音频资源
    public getAudioAssets(audioPath: string, isCommon: boolean = false): AudioClip {
        if (isCommon) {
            return this.getCommonAssets(audioPath, "Audio") as AudioClip;
        } else {
            return this.getAssets(audioPath, "Audio") as AudioClip;
        }
    }

    // 释放bundle
    public releaseBundle(): void {
        if (!this._bundleName) {
            return;
        }
        let bundle = assetManager.getBundle(this._bundleName);
        bundle.releaseAll()
    }
}

