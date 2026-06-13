import EChatUserAPI from '../../api/EChatUserAPI';
import ConversationSnapshotsViewModel from './ConversationSnapshotsViewModel';
import FriendsViewModel from './FriendsViewModel';
import exposeBinding from '../../mvvm/exposeBinding';
import UsersViewModel from '../../view_models/users/UsersViewModel';
import ConversationSnapshotsAndFriendsActiveMenuItem from '../../enums/ConversationSnapshotsAndFriendsActiveMenuItem';
export default class ConversationSnapshotsAndFriendsViewModel{
	constructor({showPm, getPmOtherUserIdFromConversationId, getActivePmConversationId}){
		this._conversationSnapshots = new ConversationSnapshotsViewModel({
			showPm, getPmOtherUserIdFromConversationId,
			getActivePmConversationId});
		this.load = this.load.bind(this);
		this._friends = new FriendsViewModel();
		this._activeMenuItem = ConversationSnapshotsAndFriendsActiveMenuItem.ConversationSnapshots;
		exposeBinding(this, 'activeMenuItem', ()=>this.activeMenuItem, (value)=>this.activeMenuItem = value);
	}
	get associates(){
		return UsersViewModel.instance.associates;
	}
	get activeMenuItem(){
		return this._activeMenuItem;
	}
	set activeMenuItem(value){
		if(this._activeMenuItem===value)return;
		this._activeMenuItem = value;
		this.bindingsHandler.changed('activeMenuItem', value);
	}
	get conversationSnapshots(){
		return this._conversationSnapshots;
	}
	get friends(){
		return this._friends;
	}
	load(){
		return this._conversationSnapshots.load();
	}
}