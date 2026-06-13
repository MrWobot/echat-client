import exposeBinding from '../../mvvm/exposeBinding';
import exposeMethod from '../../mvvm/exposeMethod';
import eventEnable from '../../core/eventEnable';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import UserProfileSummarysManager from '../../users/UserProfileSummarysManager';
import IgnoresManager from '../../ignores/IgnoresManager';
export default class MessageGroupViewModel{
	constructor({message, remove, conversation}){
		this._remove = remove;
		this._conversation = conversation;
		this._messages=[message];
		eventEnable(this);
		
		this.add = this.add.bind(this);
		this.clickedFrom = this.clickedFrom.bind(this);
		this.setGetPosition = this.setGetPosition.bind(this);
		this.isIgnoredChanged = this.isIgnoredChanged.bind(this);
		this.dispose = this.dispose.bind(this);
		this._handleMessageDispose = this._handleMessageDispose.bind(this);
		this._handleMessageGoTo = this._handleMessageGoTo.bind(this);
		message.addEventListener('goTo', this._handleMessageGoTo);
		message.addEventListener('dispose', this._handleMessageDispose);
		this._userProfileSummary = UserProfileSummarysManager.instance.getUserProfileSummaryViewModel(message.userId);
		this._isIgnored = IgnoresManager.instance.isIgnored(message.userId);
		exposeBinding(this, 'isIgnored', ()=>this.isIgnored);
	}
	get size(){
		return this._messages.length;
	}
	get sentAtOldest(){
		return this._messages[0].sentAt;
	}
	get sentAtLatest(){
		return this._messages[this._messages.length-1].sentAt;
	}
	get userId(){
		return this._messages[0].userId;
	}
	get minId(){
		return this._messages[0].id;
	}
	get maxId(){
		return this._messages[this._messages.length-1].id;
	}
	get messages(){
		return this._messages;
	}
	get isIgnored(){
		return this._isIgnored;
	}
	isIgnoredChanged(value){
		console.log('isIgnoredChanged in viewmodel');
		console.log(value);
		this._isIgnored = value;
		this.bindingsHandler.changed('isIgnored', value);
	}
	get userProfileSummary(){
		return this._userProfileSummary;
	}
	add(message){
		const length = this._messages.length;
		let indexToInsertAfter =length-1;
		let messageToInsertAfter;
		do{
			messageToInsertAfter=this._messages[indexToInsertAfter]; 
			if(messageToInsertAfter.sentAt<=message.sentAt){
				if(messageToInsertAfter.sentAt===message.sentAt)
					return;
				break;
			}
			indexToInsertAfter--;
		}
		while(indexToInsertAfter>=0);
		message.addEventListener('goTo', this._handleMessageGoTo);
		message.addEventListener('dispose', this._handleMessageDispose);
		const index = indexToInsertAfter+1;
		if(index>=length){
			this.dispatchEvent({type:'add', append:true, message});
			this._messages.push(message);
			return;
		}
		this._messages.splice(index, 0, message);
		this.dispatchEvent({type:'add', index, message});
	}
	clickedFrom(){
		const {userProfileSummary} = this;
		this._conversation.showUserInfo({userProfileSummary, position:(this._getPosition?this._getPosition():null)});
	}
	setGetPosition(value){
		this._getPosition = value;
	}
	dispose(){
		Array.from(this._messages).forEach(m=>m.dispose());
		this._messages = null;
		this.dispatchEvent({type:'dispose', sender:this});
	}
	_handleMessageGoTo(){
		this.dispatchEvent({type:'goTo'});
	}
	_handleMessageDispose({sender}){
		const index = this._messages.indexOf(sender);
		if(index<0){
			console.error('Something went wrong');
		}
		else{
			this._messages.splice(index, 1);
		}
		sender.removeEventListener('dispose', this._handleMessageDispose);
		sender.removeEventListener('goTo', this._handleMessageGoTo);
		if(this._messages.length<1)
			this.dispose();
	}
}