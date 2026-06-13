import Handles from '../../core/Handles';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import exposeBinding from '../../mvvm/exposeBinding';
import OverflowType from '../../enums/OverflowType';
import Constants from '../../constants/ClientOnly';
import ScrollType from '../../enums/ScrollType';
export default function buildMessageLoading({self, nEntriesPerLoad, apiLoadMessages}){
	const busyHandles = new Handles();
	self._loadedToEnd=false;
	Object.defineProperty(self, "busy", {
		get (){
			return busyHandles.taken;
		}
	});
	Object.defineProperty(self, "loadedToEnd", {		
		get (){
			return self._loadedToEnd;
		}
	});
	Object.defineProperty(self, "ableToScroll", {		
		get (){
			return self._ableToScroll;
		},
		set (value){
			self._ableToScroll = value;
		}
	});
	self._setLoadedToEnd = (value)=>{
		if(self._loadedToEnd===value)return;
		self._loadedToEnd = value;
		self.bindingsHandler.changed('loadedToEnd', value);
	}
	self.goToMessage=(messageId)=>{
		const existingMessage = self._getMessageLocal(messageId);
		if(existingMessage){
			existingMessage.goTo();
			return Promise.resolve(existingMessage);
		}
		const busyHandle = busyHandles.take();
		try{
			self._setLoadedToEnd(false);
			self._clearMessages();
			return self._loadMessages({idToExclusive:messageId, idFromInclusive:messageId})
			.then(self._loadMoreTillCanScroll)
			.catch(console.error)
			.then(()=>{
				busyHandle.dispose();
				self._getMessageLocal(messageId)?.goTo();
			});
		}
		catch(err){
			console.error(err);
			busyHandle.dispose();
			return Promise.reject(err);
		}
	};
	self.loadLatest=()=>{
		if(self.loadedToEnd){
			self._dispatchScrollIfNecessary(ScrollType.ToEnd);
			return;
		}
		const busyHandle = busyHandles.take();
		self._clearMessages();
		try{
			return self._loadMessages({scrollToEnd:true})
			.then(()=>self._loadMoreTillCanScroll({}))
			.then(()=>{
				self._setLoadedToEnd(true);
				self.newMessageFurtherDown = false;
			})
			.catch(console.error)
			.then(()=>busyHandle.dispose());
		}
		catch(err){
			console.error(err);
			busyHandle.dispose();
		}
	};
	self.lazyLoad=({goingUpElseDown})=>
	{
		if(isNullOrUndefined(goingUpElseDown))throw new Error();
		if(self._doingLazyLoad)return;
		self._doingLazyLoad = true;
		const busyHandle = busyHandles.take();
		const params = {
			goingUpElseDown
		};
		if(goingUpElseDown){
			params.idToExclusive = self._minMessageId;
		}
		else{
			params.idFromInclusive = self._maxMessageId+1;
		}
		self._loadMessages(params)
		.catch(console.error)
		.then(()=>{
			setTimeout(()=>{
			self._doingLazyLoad=false;
			busyHandle.dispose();
			}, 0);
		});
	};
	self._loadMoreTillCanScroll=(params)=>{
		if(self.ableToScroll){
			return;
		}
		let{nLoadMoreAttempt, isDownElseUp, upOnly} = params||{nLoadMoreAttempt:1};
		if(isNullOrUndefined(nLoadMoreAttempt))nLoadMoreAttempt = 1;
		if(nLoadMoreAttempt>Constants.MAX_N_LOAD_MORE_ATTEMPTS)
			return;
		const oldMinMessageId = self._minMessageId;
		const oldMaxMessageId = self._maxMessageId;
		const goDown = isDownElseUp&&!upOnly;
		return (goDown
			?self._loadMessages({idFromInclusive:self._maxMessageId+1})
			:self._loadMessages({idToExclusive:self._minMessageId}))
		.then(()=>{
			if(goDown){
				if(oldMaxMessageId===self._maxMessageId){
					upOnly = true;
					return false;//False cos now want to do up instead.
				}
			}
			else{
				if(oldMinMessageId===self._minMessageId){
					return false;
				}
			}
		})
		.catch(console.error)
		.then((reachedBottom)=>{
			if(reachedBottom)
				return;
			/*
			if(reachedBottom)return;*/
			return self._loadMoreTillCanScroll({
				nLoadMoreAttempt:nLoadMoreAttempt+1,
				isDownElseUp:!isDownElseUp,
				upOnly
			});
		});
	};
	self._loadMessages=({idToExclusive, idFromInclusive, secondPass, scrollToEnd})=>
	{//TODO stop if returns none both ways.
		return apiLoadMessages({
			conversationId:self._conversationId, 
			idToExclusive,
			idFromInclusive,
			nEntries:nEntriesPerLoad
		})
		.then(({
		entries, 
		reactions,
		userMultimediaItems,
		successful,
        failedReason,
		reachedBottom})=>{
			if(!successful){
				//TODO handle failure here
				return;
			}
			const overflowType = self._getOverflowType({idFromInclusive, idToExclusive});
			self._handleMessages({entries, reactions, overflowType, scrollToEnd, userMultimediaItems});
			if(!isNullOrUndefined(idFromInclusive)&&isNullOrUndefined(idToExclusive)){
				if(reachedBottom||entries.length<1){
					self._setLoadedToEnd(true);
				}
				else if(!secondPass){
					//return self._loadMessages({idToExclusive, idFromInclusive, secondPass:true, busyHandle});
				}
			}
			return reachedBottom;
		})
	};
	self._getOverflowType = ({idFromInclusive, idToExclusive})=>{
		if(isNullOrUndefined(idToExclusive))
			return OverflowType.Start;
		if(isNullOrUndefined(idFromInclusive))
			return OverflowType.End;
		return OverflowType.None;
	};
	self.loadLatest = self.loadLatest.bind(self);
	self.lazyLoad = self.lazyLoad.bind(self);
	self._loadMessages = self._loadMessages.bind(self);
	self.goToMessage = self.goToMessage.bind(self);
	self._getOverflowType = self._getOverflowType.bind(self);
	self._setLoadedToEnd = self._setLoadedToEnd.bind(self);
	exposeBinding(self, 'busy', ()=>self.busy);
	exposeBinding(self, 'loadedToEnd', ()=>self.loadedToEnd);
}