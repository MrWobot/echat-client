import EChatUserAPI from '../../api/EChatUserAPI';
import throwSomethingWentWrong from '../../core/throwSomethingWentWrong';
import exposeBinding from '../../mvvm/exposeBinding';
import eventEnable from '../../core/eventEnable';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import CurrentUserId from '../../authentication/CurrentUserId';
import buildMessageGroupHandling from './buildMessageGroupHandling';
import buildMessageLoading from './buildMessageLoading';
import IgnoresManager from '../../ignores/IgnoresManager';
import ConversationType from '../../enums/ConversationType';//TODO cleanup dependencies
import ConversationSnapshotViewModel from './ConversationSnapshotViewModel';
import ConversationSnapshotMessageViewModel from './ConversationSnapshotMessageViewModel';
import Constants from '../../constants/ClientOnly';
import ScrollType from '../../enums/ScrollType';
import Handles from '../../core/Handles';
import WhenFinishedModifying from '../../core/WhenFinishedModifying';
export default class ConversationSnapshotsViewModel{
	constructor({showPm, getPmOtherUserIdFromConversationId, getActivePmConversationId}){
		eventEnable(this);
		this._showPm= showPm;
		this._getPmOtherUserIdFromConversationId = getPmOtherUserIdFromConversationId;
		//this._mapConversationIdToEntry = new Map();
		//this._entries = [];
		this._handleMessageConversationSnapshotsOverload = this._handleMessageConversationSnapshotsOverload.bind(this);
		//this.load = this.load.bind(this);
		this._canBeGrouped = this._canBeGrouped.bind(this);
		this.dispose = this.dispose.bind(this);
		this._scheduleUpdateHasUnseen = this._scheduleUpdateHasUnseen.bind(this);
		this._updateHasUnseen = this._updateHasUnseen.bind(this);
		this.getByConversationId = this.getByConversationId.bind(this);
		this._setLoadedSuccessfully = this._setLoadedSuccessfully.bind(this);
		const disposes = (this._disposes = []);
		this._hasUnseen = false;
		this._whenFinishedModifyingUpdateHasUnseen = new WhenFinishedModifying({delay:0, callback:this._updateHasUnseen});
		buildMessageGroupHandling({
			self:this,
			getUserIdFromGroupOrMessageForMappingOverload:(m)=>m.otherUserId,
			createMessageGroupViewModel:(params)=>
				new ConversationSnapshotViewModel({...params, showPm, getActivePmConversationId, seenChanged:this._updateHasUnseen}), 
			createMessageViewModel:(params)=>{
				return new ConversationSnapshotMessageViewModel(params);
			},
			maxNMessages:Constants.MAX_N_LOADED_CONVERSATION_SNAPSHOTS
		});
		buildMessageLoading({
			self:this, 
			nEntriesPerLoad:Constants.N_CONVERSATION_SNAPSHOTS_PER_LOAD,
			apiLoadMessages:EChatUserAPI.instance.getConversationSnapshots
		});
		disposes.push(EChatUserAPI.instance.addEventListener('message', 
			this._handleMessageConversationSnapshotsOverload));
		disposes.push(IgnoresManager.instance
			.addEventListener('ignoredChanged', this._handleIgnoredChanged)
		);
		window.conversationSnapshotsViewModel = this;
		exposeBinding(this, 'hasUnseen', ()=>this.hasUnseen);
		this._loadingHandles = new Handles({onChange:()=>this.bindingsHandler.changed('loading', this.loading)});
		this._loadingHandleInitialize = this._loadingHandles.take();
		exposeBinding(this, 'loading', ()=>this.loading);
		exposeBinding(this, 'loadedSuccessfully', ()=>this.loadedSuccessfully);
		this._loadedSuccessfully = false;
	}
	getByConversationId(conversationId){
		return this._messageGroups.find(m=>m.conversationId==conversationId);
	}
	/*setSeen(conversationId, messageId, seen){
		if(isNullOrUndefined(conversationSnapshot))return;
		conversationSnapshot.setSeenOnMessage(messageId, seen);
	}*/
	get hasUnseen(){
		return this._hasUnseen;
	}
	get latest(){
		return this._messageGroups[this._messageGroups.length-1];
	}
	get loading(){
		return this._loadingHandles.taken;
	}
	get loadedSuccessfully(){
		return this._loadedSuccessfully;
	}
	_setLoadedSuccessfully(value){
		if(this._loadedSuccessfully === value)return;
		this._loadedSuccessfully = value;
		this.bindingsHandler.changed('loadedSuccessfully', value);
	}
	load(){
		const handle = this._loadingHandles.take();
		try{
			return this.loadLatest({scrollToEnd:true}).then(didLoad=>{
				if(didLoad)this._updateHasUnseen();
				handle.dispose();
				this._setLoadedSuccessfully(true);
				return didLoad;
			}).catch((err)=>{
				handle.dispose();
				this._setLoadedSuccessfully(false);
				console.error(err);
			});
		}
		catch(err){
			handle.dispose();
			this._setLoadedSuccessfully(false);
			console.error(err);
		}
	}
	_handleMessageConversationSnapshotsOverload(message){
		if(message.conversationType!==ConversationType.Pm)return;
		const {conversationId, conversationType, sentAt, userId, content, version}=message;
		const userIdsInConversation = [userId];
		if(userId===CurrentUserId.get())
		{
			const otherUserId = this._getPmOtherUserIdFromConversationId(conversationId);
			if(otherUserId)
				userIdsInConversation.push(otherUserId);
		}
		else{
			//this.setSeen(conversationId, message.id, false);
		}
		message.userIdsInConversation = userIdsInConversation;
		this._handleIncomingMessage(message);
		const messageGroups = this._messageGroups;
		let seenTop = false, disposed = false;
		for(var messageGroup of messageGroups.slice().reverse()){
			if(messageGroup.conversationId!==conversationId)
				continue;
			if(!seenTop){
				seenTop = true;
				continue;
			}
			messageGroup.dispose();
			disposed = true;
		}
		if(disposed){			
			this._dispatchScrollIfNecessary(ScrollType.PinToEnd);
			this._updateMinMaxMessageId();
		}
		this._scheduleUpdateHasUnseen();
	}
	_scheduleUpdateHasUnseen(){
		this._whenFinishedModifyingUpdateHasUnseen.trigger();
	}
	_updateHasUnseen(){
		const hasUnseen = this._messageGroups.find(m=>!m.seen)?true:false;
		if(this.hasUnseen===hasUnseen)return;
		this._hasUnseen = hasUnseen;
		this.bindingsHandler.changed('hasUnseen', hasUnseen);
	}
	_canBeGrouped(group, message){
		return message.conversationId===group.conversationId;
	}
	dispose(){
		this._disposes.forEach(d=>d());
		this.bindingsHandler?.dispose();
	}
}