import enableAcceptBindings from '../mvvm/enableAcceptBindings';
import exposeBinding from '../mvvm/exposeBinding';
import API from '../api/API';
export default class NotificationsViewModel{
	constructor(){
		this.showNotifications = this.showNotifications.bind(this);
		this._nNotifications=9;
		exposeBinding(this, 'nNotifications', ()=>this.nNotifications);
	}
	get nNotifications(){
		return this._nNotifications;
	}
	showNotifications(){
		
	}
}