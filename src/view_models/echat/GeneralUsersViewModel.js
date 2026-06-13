import exposeBinding from '../../mvvm/exposeBinding';
import exposeMethod from '../../mvvm/exposeMethod';
import eventEnable from '../../core/eventEnable';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import MessageViewModel from './MessageViewModel';
export default class {
	constructor({api}){
		eventEnable(this);
		this._api = api;
		this._handleUserCameOnline = this._handleUserCameOnline.bind(this);
		this._handleUserWentOffline = this._handleUserWentOffline.bind(this);
		this.dispose = this.dispose.bind(this);
		this._users = [];
		exposeBinding(this, 'users', ()=>this.users, (value)=>this.users = value);
		this._disposes = [
			api.addEventListener('message', this._handleMessage),
			api.addEventListener('userCameOnline', this._handleUserCameOnline),
			api.addEventListener('userWentOffline', this._handleUserWentOffline)
		];
	}
	get users(){
		return this._users;
	}
	_handleUserCameOnline(){
		
	}
	_handleUserWentOffline(){
		
	}
	dispose(){
		const api = this._api;
		this._disposes.forEach(d=>d());
	}
}