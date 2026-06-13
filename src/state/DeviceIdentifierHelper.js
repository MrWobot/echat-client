import GlobalLocalStorage from '../local_storage/Global';
import RandomHelper from '../core/RandomHelper';

export default class DeviceIdentifierHelper{
	static getDeviceIdentifier(){
		let deviceIdentifier = GlobalLocalStorage.getDeviceIdentifier();
		if(!deviceIdentifier){
			deviceIdentifier = DeviceIdentifierHelper._createNew();
			GlobalLocalStorage.setDeviceIdentifier(deviceIdentifier);
		}
		return deviceIdentifier;
	}
	static _createNew(){
		return String(new Date().getTime())+RandomHelper.getAlphaNumericString(2);
	}
}