import LocalStorage from '../core/LocalStorage';
const globalLocalStorage= new LocalStorage('global');
const TOKEN_KEY='token';
const DEVICE_STATE_KEY='deviceState';
const DEVICE_IDENTIFIER_KEY='deviceIdentifier';
export default class GlobalLocalStorage{
	static getToken(){
		return globalLocalStorage.get(TOKEN_KEY);
	}
	static setToken(value){
		globalLocalStorage.set(TOKEN_KEY, value);
	}
	static getDeviceIdentifier(){
		return globalLocalStorage.get(DEVICE_IDENTIFIER_KEY);
	}
	static setDeviceIdentifier(value){
		globalLocalStorage.set(DEVICE_IDENTIFIER_KEY, value);
	}
	static getDeviceState(){
		return globalLocalStorage.get(DEVICE_STATE_KEY);
	}
	static setDeviceState(value){
		globalLocalStorage.set(DEVICE_STATE_KEY, value);
	}
}