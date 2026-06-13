import enableAcceptBindings from '../mvvm/enableAcceptBindings';
import exposeBinding from '../mvvm/exposeBinding';
import API from '../api/API';
export default class ConversationsViewModel{
	constructor(){
		this.showConversations = this.showConversations.bind(this);
		this._nNotifications=3;
		exposeBinding(this, 'nNotifications', ()=>this.nNotifications);
	}
	get nNotifications(){
		return this._nNotifications;
	}
	showConversations(){
		
	}
}