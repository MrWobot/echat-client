import eventEnable from '../core/eventEnable';
import isNullOrUndefined from '../core/isNullOrUndefined';
export default class UserNotificationsHandle{
	constructor({notificationType, at, api}){
		eventEnable(this);
		this._notificationType = notificationType;
		this._at = at;
		this._api = api;
		this.update = this.update.bind(this);
		this.setNonNullAt = this.setNonNullAt.bind(this);
	}
	get at(){
		return this._at;
	}
	set at(value){
		this._at = value;
	}
	setNonNullAt(value){
		if(isNullOrUndefined(value))return false;
		if(value<=this._at)return false;
		this._at = value;
		return true;
	}
	clearAt(upToAtInclusive){
		if(isNullOrUndefined(this._at))return;
		this._at = null;
		this._api.clearUserNotification({
			notificationType:this._notificationType, 
			upToAtInclusive});
	}
	get has(){
		return (!isNullOrUndefined(this._at))&&(this._at>0);
	}
	update(at){
		if(this._at===at)return;
		this._at = at;
		this.dispatchEvent({type:'changed'});
	}
}