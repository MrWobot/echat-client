import isNullOrUndefined from '../../core/isNullOrUndefined';
import exposeBinding from '../../mvvm/exposeBinding';
import OverflowType from '../../enums/OverflowType';
import ScrollType from '../../enums/ScrollType';
import CurrentUserId from '../../authentication/CurrentUserId';
export default function buildMessageHandling({
		self, hoveringChanged, maxNMessages,
		getUserIdFromGroupOrMessageForMappingOverload
	}){	
	if(isNullOrUndefined(maxNMessages))
		throw new Error();
	self._createdBy = new Error().stack;
	self._getUserIdFromGroupOrMessageForMapping = !isNullOrUndefined(getUserIdFromGroupOrMessageForMappingOverload)
		?getUserIdFromGroupOrMessageForMappingOverload:(m)=>m.userId;
	self._mapUserIdToMessages = new Map();
	self._mapMessageIdToMessage = new Map();
	self._messageGroups = [];
	self._isAtEnd = true;
	let _newMessageFurtherDown = false;
	let _hasMessages = false;
	Object.defineProperty(self, "isAtEnd", {		
		get (){
			return self._isAtEnd;
		},
		set (value){
			if(value)
				_setNewMessageFurtherDown(false);	
			if(self._isAtEnd===value)return;
			self._isAtEnd = value;
			self.bindingsHandler.changed('isAtEnd', value);
		}
	});
	Object.defineProperty(self, "newMessageFurtherDown", {		
		get (){
			return _newMessageFurtherDown;
		},
		set(value){
			if(_newMessageFurtherDown===value)return;
			_newMessageFurtherDown = value;
			self.bindingsHandler.changed('newMessageFurtherDown', value);
		}
	});
	Object.defineProperty(self, "hasMessages", {		
		get (){
			return _hasMessages;
		}
	});
	const _updateHasMessages=()=>{		
		const value = self._messageGroups&&self._messageGroups[0]?true:false;
		if(_hasMessages===value)return;
		_hasMessages = value;
		self.bindingsHandler.changed('hasMessages', value);
	};
	const _setNewMessageFurtherDown = (value)=>{
		_newMessageFurtherDown = value;
		self.bindingsHandler.changed('newMessageFurtherDown', value);
	};
	exposeBinding(self, 'newMessageFurtherDown', ()=>self.newMessageFurtherDown);
	exposeBinding(self, 'hasMessages', ()=>self.hasMessages);
	self._updateMinMaxMessageId =()=>{
		const oldMaxMessageId = self._maxMessageId;
		self._minMessageId=self._messageGroups[0].minId;
		self._maxMessageId=self._messageGroups[self._messageGroups.length-1].maxId;
		if(oldMaxMessageId>self._maxMessageId){
			self._setLoadedToEnd(false);
		}
	};
	self._overflow = (overflowType)=>{
		if(overflowType===OverflowType.None)
				return;
		let nMoreToOverflow = self._mapMessageIdToMessage.size-maxNMessages;
		if(nMoreToOverflow<=0)
			return;
		let nextMessageGroup;
		const messageGroups = self._messageGroups;
		if(overflowType===OverflowType.Start)
			nextMessageGroup = ()=>messageGroups[0];
		else
		{
			self._setLoadedToEnd(false);
			nextMessageGroup = ()=>messageGroups[messageGroups.length - 1];
		}
		let disposed = false;
		while(nMoreToOverflow>0){
			const messageGroup = nextMessageGroup();
			const size = messageGroup.size;
			if(size<=nMoreToOverflow){
				messageGroup.dispose();
				disposed = true;
				nMoreToOverflow-=size;
				continue;
			}
			break;
			//TODO This is what's causing strange bouncing.
			let messages = messageGroup.messages;
			if(overflowType===OverflowType.Start)
				messages = messages.slice(0, nMoreToOverflow);
			else
				messages = messages.slice(messages.length - nMoreToOverflow, messages.length);
			messages.forEach(m=>m.dispose());
			disposed = true;
			break;
		}
		self._dispatchScrollIfNecessary(overflowType===OverflowType.Start?ScrollType.PinToEnd:ScrollType.PinToStart);
	};
	self._deleteMessages = (ids)=>{
		ids.forEach(id=>{
			const message = self._mapMessageIdToMessage.get(id);
			if(!message)return;
			message.dispose();
		});
	};
	self._modifiedMessage = (message)=>{
		const existingMessage = self._mapMessageIdToMessage.get(message.id);
		if(!existingMessage)return false;
		existingMessage.updateContent(message);
		console.log('UATING WITH');
		console.log(message.userMultimediaItems);
		existingMessage.updateUserMultimediaItems(message.userMultimediaItems);
		return true;
	};
	self._hasMessage = function(messageId){
		return (!isNullOrUndefined(self._minMessageId))
			&&(!isNullOrUndefined(self._maxMessageId))
			&&(messageId>=self._minMessageId)
			&&(messageId<=self._maxMessageId);
	};
	self._getMessageLocal = function(messageId){
		return self._mapMessageIdToMessage.get(messageId);
	};
	self._clearMessages = function(){
		this._minMessageId=null;
		this._maxMessageId=null;
		Array.from(self._messageGroups).forEach(m=>{
			m.dispose();
		});
		self._messageGroups =[];
		self._mapUserIdToMessages.clear();
		self._mapMessageIdToMessage.clear();
	};
	self._handleIncomingMessage=function(message){
		if(!self.isAtEnd){
			if(message.userId!==CurrentUserId.get())
				_setNewMessageFurtherDown(true);	
		}
		if(!self._loadedToEnd){
			return;
		}
		//TODO edge case when message inserted further up.
		const isAtEnd = self.isAtEnd;
		self._handleMessage(message);
		if(!isAtEnd)
			self._dispatchScrollIfNecessary(ScrollType.PinToStart);
		self._overflow(OverflowType.Start);
		self._dispatchScrollIfNecessary(isAtEnd?ScrollType.ToEnd:ScrollType.PinToEnd);
		self._updateMinMaxMessageId();
		_updateHasMessages();
	};
	self._handleMessages=function({entries, reactions, userMultimediaItems, overflowType, scrollToEnd}){
		if(isNullOrUndefined(entries))
			return;
		if(entries.length<1)return;
		let mapMessageIdToReactions;
		if(reactions){
			mapMessageIdToReactions = new Map();
			reactions.forEach(r=>{
				let reactionsForMessageId = mapMessageIdToReactions.get(r.messageId);
				if(!reactionsForMessageId)
				{
					reactionsForMessageId = [];
					mapMessageIdToReactions.set(r.messageId, reactionsForMessageId);
				}
				reactionsForMessageId.push(r);
			});
		}
		let mapMessageIdToUserMultimediaItems;
		if(userMultimediaItems){
			mapMessageIdToUserMultimediaItems = new Map();
			userMultimediaItems.forEach(r=>{
				let userMultimediaItemsForMessageId = mapMessageIdToUserMultimediaItems.get(r.messageId);
				if(!userMultimediaItemsForMessageId)
				{
					userMultimediaItemsForMessageId = [];
					mapMessageIdToUserMultimediaItems.set(r.messageId, userMultimediaItemsForMessageId);
				}
				userMultimediaItemsForMessageId.push(r);
			});
		}
		entries.sort((a, b)=>b.id-a.id);
		entries.forEach(e=>self._handleMessage(e, mapMessageIdToReactions?.get(e.id), mapMessageIdToUserMultimediaItems?.get(e.id)));
		switch(overflowType){
			case OverflowType.Start:
				self._dispatchScrollIfNecessary(ScrollType.PinToStart);
				break;
			case OverflowType.End:
				self._dispatchScrollIfNecessary(ScrollType.PinToEnd);
				break;
		}
		if(scrollToEnd){
			self._dispatchScrollIfNecessary(ScrollType.ToEnd);
		}
		else{
			self._overflow(overflowType);
			switch(overflowType){
				case OverflowType.Start:
					self._dispatchScrollIfNecessary(ScrollType.PinToEnd);
					break;
				case OverflowType.End:
					self._dispatchScrollIfNecessary(ScrollType.PinToStart);
					break;
			}
		}
		self._updateMinMaxMessageId();
		_updateHasMessages();
	};
	self._dispatchGroup=function(model, append, insertIndex){
		self.dispatchEvent({type:'group', append, insertIndex, model});
	};
	self._mapByUserId=function(group){
		const userId = self._getUserIdFromGroupOrMessageForMapping(group);
		let setMessages = self._mapUserIdToMessages.get(userId);
		if(isNullOrUndefined(setMessages)){
			setMessages = new Set();
			self._mapUserIdToMessages.set(userId, setMessages);
		}
		setMessages.add(group);
	};
	self._demapByUserId=function(message){
		const userId = self._getUserIdFromGroupOrMessageForMapping(message);
		const setMessages = self._mapUserIdToMessages.get(userId);
		if(isNullOrUndefined(setMessages))
			return;
		setMessages.delete(message);
		if(setMessages.size<1)
			self._mapUserIdToMessages.delete(userId);
	};
	self._handleIgnoredChanged=function({userId, isIgnored}){
		const groups = self._mapUserIdToMessages.get(userId);
		if(!groups){
			return;
		}
		groups.forEach(m=>m.isIgnoredChanged(isIgnored));
	};
	self._disposeMessageGroupHandling = function(){
		self._clearMessages();
	}
	self._handleMessageGroupDispose = ({sender})=>{
		sender.removeEventListener('dispose', self._handleMessageGroupDispose);
		const index = self._messageGroups.indexOf(sender);
		if(index<0){
			console.error('SOMETHING WENT WRONG');
		}
		else{
			self._messageGroups.splice(index, 1);
		}
		_updateHasMessages();
	};
	self._handleMessageDispose = ({sender})=>{	
		sender.removeEventListener('dispose', self._handleMessageDispose);
		self._demapByUserId(sender);
		self._mapMessageIdToMessage.delete(sender.id);
	};
	self._dispatchScrollIfNecessary = (scrollType)=>{
		self.dispatchEvent({type:'scrollIfNecessary', scrollType});
	};
	self._dispatchUpdateScrollbar = ()=>{
		self.dispatchEvent({type:'updateScrollbar'});
	};
	self._clearMessages = self._clearMessages.bind(self);
	self._handleIncomingMessage = self._handleIncomingMessage.bind(self);
	self._handleMessages = self._handleMessages.bind(self);
	self._dispatchGroup = self._dispatchGroup.bind(self);
	self._mapByUserId = self._mapByUserId.bind(self);
	self._demapByUserId = self._demapByUserId.bind(self);
	self._handleIgnoredChanged = self._handleIgnoredChanged.bind(self);
	self._disposeMessageGroupHandling = self._disposeMessageGroupHandling.bind(self);
	self._handleMessageGroupDispose = self._handleMessageGroupDispose.bind(self);
	self._handleMessageDispose = self._handleMessageDispose.bind(self);
	self._dispatchScrollIfNecessary = self._dispatchScrollIfNecessary.bind(self);
	exposeBinding(self, 'isAtEnd', ()=>self.isAtEnd);
}