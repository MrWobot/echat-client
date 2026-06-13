import isNullOrUndefined from '../core/isNullOrUndefined';
import UserNotificationsHandle from './UserNotificationsHandle';
let instance;
export default class UserNotificationsManager{
	static initialize(params){
		if(!isNullOrUndefined(instance))throw new Error('Already Initialized');
		instance = new UserNotificationsManager(params);
		return instance;
	}
	static get instance(){
		if(isNullOrUndefined(instance))throw new Error('Not initialized');
		return instance;
	}
	static dispose(){
		if(isNullOrUndefined(instance))return;
		instance.dispose();
		instance = null;
	}
	constructor({api, userNotifications}){
		this._currentUserNotifications = userNotifications;
		this._api = api;
		this._mapNotificationTypeToHandle = new Map();
		this.getHandle = this.getHandle.bind(this);
		this.dispose = this.dispose.bind(this);
		this._getAt = this._getAt.bind(this);
		this._handleUpdate = this._handleUpdate.bind(this);
		this._disposes = [api.addEventListener('userNotificationUpdate', this._handleUpdate)];
	}
	getHandle({notificationType}){
		let handle = this._mapNotificationTypeToHandle.get(notificationType);
		if(handle)
			return handle;
		handle = new UserNotificationsHandle({
			notificationType,
			at:this._getAt(notificationType),
			api:this._api
		});
		this._mapNotificationTypeToHandle.set(notificationType, handle);
		return handle;
	}
	dispose(){
		this._mapNotificationTypeToHandle.clear();
		this._disposes.forEach(d=>d());
	}
	_getAt(notificationType){
		return this._currentUserNotifications?.entries?.find(u=>u.notificationType===notificationType)?.at;
	}
	_handleUpdate({notificationType, at}){
		this._mapNotificationTypeToHandle.get(notificationType)?.update(at);
	}
}