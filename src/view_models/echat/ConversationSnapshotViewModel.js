import exposeBinding from '../../mvvm/exposeBinding';
import UserPopupMenuViewModel from './UserPopupMenuViewModel';
import EChatUserAPI from '../../api/EChatUserAPI';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import throwSomethingWentWrong from '../../core/throwSomethingWentWrong';
import UserProfileSummarysManager from '../../users/UserProfileSummarysManager';
import CurrentUserId from '../../authentication/CurrentUserId';
import MessageGroupViewModel from './MessageGroupViewModel';
import eventEnable from '../../core/eventEnable';
import IgnoresManager from '../../ignores/IgnoresManager';
export default class ConversationSnapshotViewModel{
	constructor(params){
		eventEnable(this);
		const {message, showPm, remove, getActivePmConversationId, seenChanged}=params;
		this._getActivePmConversationId = getActivePmConversationId;
		this._conversationId = message.conversationId;
		this._otherUserId = message.otherUserId;
		this._showPm = showPm;
		this._seenChanged = seenChanged;
		this.clicked = this.clicked.bind(this);
		this._remove = remove;//?
		this._message = message;
		
		this.add = this.add.bind(this);
		
		this.clickedFrom = this.clickedFrom.bind(this);
		this.setGetPosition = this.setGetPosition.bind(this);
		this.isIgnoredChanged = this.isIgnoredChanged.bind(this);
		this.dispose = this.dispose.bind(this);
		this._handleMessageDispose = this._handleMessageDispose.bind(this);
		this._handleMessageGoTo = this._handleMessageGoTo.bind(this);
		//message.addEventListener('goTo', this._handleMessageGoTo);
		message.addEventListener('dispose', this._handleMessageDispose);
		this._userProfileSummary = UserProfileSummarysManager.instance.getUserProfileSummaryViewModel(message.otherUserId);
		this._isIgnored = IgnoresManager.instance.isIgnored(message.otherUserId);
		exposeBinding(this, 'isIgnored', ()=>this.isIgnored);//TODO implement ignore
		exposeBinding(this, 'seen', ()=>this.seen);
	}
	get conversationId(){
		return this._conversationId;
	}
	get otherUserId(){
		return this._otherUserId;
	}
	clicked(){
		this._showPm({otherUserId:this._otherUserId});
	}
	get seen(){
		return this._message.userId===CurrentUserId.get()||this._message.seen;
	}
	setSeenOnMessage(messageId, seen){
		if(this._message.id!==messageId)return;
		const oldSeen = this.seen;
		this._message.seen = seen;
		if(oldSeen!==seen){
			this.bindingsHandler.changed('seen', seen);
			this._seenChanged();
		}
	}
	get size(){
		return 1;
	}
	get sentAtOldest(){
		return this._message.sentAt;
	}
	get sentAtLatest(){
		return this._message.sentAt;
	}
	get userId(){
		return this._message.userId;
	}
	get minId(){
		return this._message.id;
	}
	get maxId(){
		return this._message.id;
	}
	get messages(){
		return [this._message];
	}
	get isIgnored(){
		return this._isIgnored;
	}
	isIgnoredChanged(value){
		console.log('isIgnored changed in conversationsnapshotviewmodel');
		this._isIgnored = value;
		this.bindingsHandler.changed('isIgnored', value);
	}
	get userProfileSummary(){
		return this._userProfileSummary;
	}
	add(message){
		this.dispatchEvent({type:'add', index:0, message});
		const oldSeen = this.seen;
		this._message?.dispose();
		this._message = message;
		if(this._getActivePmConversationId()===message.conversationId){
			message.seen = true;
		}
		const thisSeen = this.seen;
		if(oldSeen!==thisSeen){
			this.bindingsHandler.changed('seen', thisSeen);
			this._seenChanged();
		}
	}
	clickedFrom(){
		UserPopupMenuViewModel.show(this.userProfileSummary,
			this._getPosition?this._getPosition():null);
	}
	setGetPosition(value){
		this._getPosition = value;
	}
	dispose(){
		this.bindingsHandler.dispose();
		this._message?.dispose();
		this._message = null;
		this.dispatchEvent({type:'dispose', sender:this});
	}
	_handleMessageGoTo(){
		this.dispatchEvent({type:'goTo'});
	}
	_handleMessageDispose({sender}){
		sender.removeEventListener('dispose', this._handleMessageDispose);
		sender.removeEventListener('goTo', this._handleMessageGoTo);
		/*if(this._messages.length<1)
			this.dispose();*/
	}
}