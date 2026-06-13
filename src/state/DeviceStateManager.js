import GlobalLocalStorage from '../local_storage/Global';
import DeviceIdentifierHelper from './DeviceIdentifierHelper';
import FrequencyLimitedCallback from '../core/FrequencyLimitedCallback';
import DeviceState from '../messages/DeviceState';
import WhenFinishedModifying from '../core/WhenFinishedModifying';
import API from '../api/API';
let instance = null;
export default class DeviceStateManager{
	static initialize({snippetsViewModel, shareAccrossDevices}){
		if(DeviceStateManager._instance)return;
		DeviceStateManager._instance = new DeviceStateManager({snippetsViewModel, shareAccrossDevices});
	}
	static get instance(){
		return DeviceStateManager._instance;
	}
	constructor({snippetsViewModel, shareAccrossDevices}){
		this._snippetsViewModel = snippetsViewModel;
		this._shareAccrossDevices = shareAccrossDevices;
		this.scheduleSave= this.scheduleSave.bind(this);
		this.getDeviceState= this.getDeviceState.bind(this);
		this._save= this._save.bind(this);
		
		this._whenFinishedModifying = new WhenFinishedModifying({delay:333, callback:this._save});
		this._frequencyLimitedCallback = new FrequencyLimitedCallback({frequencyHz:0.2});
	}
	getDeviceState(){
		return new Promise((resolve, reject)=>{
			let deviceStateJson= GlobalLocalStorage.getDeviceState();
			if(deviceStateJson){
				let deviceState = DeviceState.fromJSON(deviceStateJson);
				resolve(deviceState);
				return;
			}
			API.getDeviceState({deviceIdentifier:GlobalLocalStorage.getDeviceIdentifier()})
				.then((deviceState)=>{
					GlobalLocalStorage.setDeviceState(DeviceState.toJSON(deviceState));
					resolve(deviceState);
				}).catch(reject);
		});
	}
	scheduleSave(){
		this._whenFinishedModifying.trigger();
		this._frequencyLimitedCallback.trigger(this._save);
	}
	_save(){
		return new Promise((resolve, reject)=>{
			const snippetsShowing = Array.from(this._snippetsViewModel.snippetsShowing);
			snippetsShowing.sort(function(a, b){return b.forwardness - a.forwardness});
			const snippetShowingStates = snippetsShowing.map(
				snippetViewModel=>snippetViewModel.snippetShowingState).filter(snippetShowingState=>snippetShowingState.snippetId>0);
			const deviceState = {
				deviceIdentifier:DeviceIdentifierHelper.getDeviceIdentifier(), 
				snippetShowingStates,
				shareAccrossDevices:this._shareAccrossDevicess
			};
			GlobalLocalStorage.setDeviceState(DeviceState.toJSON(deviceState));
			API.setDeviceState({deviceState})
				.then(resolve).catch(reject);
		});
	}
}