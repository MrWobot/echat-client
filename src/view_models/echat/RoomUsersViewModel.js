import exposeBinding from '../../mvvm/exposeBinding';
import exposeMethod from '../../mvvm/exposeMethod';
import enableAcceptBindings from '../../mvvm/enableAcceptBindings';
import eventEnable from '../../core/eventEnable';
import Handles from '../../core/Handles';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import MessageViewModel from './MessageViewModel';
import BinarySearch from '../../core/BinarySearch';
import UserPopupMenuViewModel from './UserPopupMenuViewModel';
import UserProfileSummarysManager from '../../users/UserProfileSummarysManager';
import OnlineScopeTypes from '../../enums/OnlineScopeTypes';
import OnlineStatus from '../../enums/OnlineStatus';
import Constants from '../../constants/Generated';
import SortType from '../../enums/SortType';
import FiltersViewModel from './FiltersViewModel';
export default class RoomUsersViewModel{
	constructor({api, conversationId}){
		//TODO cleanup left users from _mapUserIdToUserProfileSummary. Shouldnt make a huge difference. Even a thousand left users in a single session is a tiny amount of mappings 
		//HOWEVER it stops the object being garbage collected. Which means the user summary is still in memory which could be more considerable.
		if(!conversationId)
			throw new Error('conversationId');
		this._conversationId = conversationId;
		enableAcceptBindings(this);
		eventEnable(this);
		this._mapUserIdToHereGoneAndTimestamp = new Map();
		this._api = api;
		this._handleEnteredRoom = this._handleEnteredRoom.bind(this);
		this._handleUserCameOnline = this._handleUserCameOnline.bind(this);
		this._handleUserWentOffline = this._handleUserWentOffline.bind(this);
		this._handleUserJoined = this._handleUserJoined.bind(this);
		this._handleUserLeft = this._handleUserLeft.bind(this);
		this._bulkUpdateOnlines = this._bulkUpdateOnlines.bind(this);
		this._bulkUpdateRecentlyOnlines = this._bulkUpdateRecentlyOnlines.bind(this);
		this._switchRecentlyOnlineBuffers = this._switchRecentlyOnlineBuffers.bind(this);
		this._scheduleRecentlyOnlineBufferSwitch = this._scheduleRecentlyOnlineBufferSwitch.bind(this);
		this._doAddRemoveRecentlyOnlineScopeForBufferPair = this._doAddRemoveRecentlyOnlineScopeForBufferPair.bind(this);
		this._userCameOnline = this._userCameOnline.bind(this);
		this._userWentOffline = this._userWentOffline.bind(this);
		this._handleClicked = this._handleClicked.bind(this);
		this.dispose = this.dispose.bind(this);
		this.sortOnlineAscending = this.sortOnlineAscending.bind(this);
		this.sortOnlineDescending = this.sortOnlineDescending.bind(this);
		this.sortUsernameAscending = this.sortUsernameAscending.bind(this);
		this.sortUsernameDescending = this.sortUsernameDescending.bind(this);
		this._compareOnlineAscending = this._compareOnlineAscending.bind(this);
		this._compareOnlineDescending = this._compareOnlineDescending.bind(this);
		this._compareUsernameAscending = this._compareUsernameAscending.bind(this);
		this._compareUsernameDescending = this._compareUsernameDescending.bind(this);
		this._handleUserOnlineStatusChanged = this._handleUserOnlineStatusChanged.bind(this);
		this._addUser = this._addUser.bind(this);
		this._repositionUser = this._repositionUser.bind(this);
		this._getCompare = this._getCompare.bind(this);
		this._filters = new FiltersViewModel({
			defaultSortTypes:[SortType.Username, SortType.Online], 
			callbackSort:(sortingMethod)=>{
				this._users.sort(sortingMethod);
				this.dispatchEvent({type:'sortedUsers', users:this._users});
			},
			getCompare:this._getCompare
		});
		this._mapUserIdToUserProfileSummary = new Map();
		this._recentlyOnlinesFirstBuffer = new Set();
		this._recentlyOnlinesSecondBuffer = new Set();
		this._users = [];
		this._disposes = [
			api.addEventListener('enteredRoom', this._handleEnteredRoom),
			api.addEventListener('userCameOnline', this._handleUserCameOnline),
			api.addEventListener('userWentOffline', this._handleUserWentOffline),
			api.addEventListener('userJoined', this._handleUserJoined),
			api.addEventListener('userLeft', this._handleUserLeft)
		];
		this._loadingHandles = new Handles({onChange:()=>this.bindingsHandler.changed('loading', this.loading)});
		this._loadingHandleInitialize = this._loadingHandles.take();
		exposeBinding(this, 'loading', ()=>this.loading);
	}
	get loading(){
		return this._loadingHandles.taken;
	}
	get filters(){
		return this._filters;
	}
	get users(){
		return this._users;
	}
	sortOnlineAscending(){
		this._filters.clickedSort(SortType.Online, true);
	}
	sortOnlineDescending(){
		this._filters.clickedSort(SortType.Online, false);
	}
	sortUsernameAscending(){
		this._filters.clickedSort(SortType.Username, true);
	}
	sortUsernameDescending(){
		this._filters.clickedSort(SortType.Username, false);
	}
	_handleUserCameOnline({userId, timestamp}){
		const hereAndTimestamp = this._mapUserIdToHereGoneAndTimestamp.get(userId);
		if(!hereAndTimestamp){
			this._userCameOnline(userId, timestamp);
			return;
		}
		const [here, hgTimestamp] = hereAndTimestamp;
		if(hgTimestamp>=timestamp)return;
		if(here)return;
		this._userCameOnline(userId, timestamp);
	}
	_handleUserWentOffline({userId, timestamp}){
		const hereAndTimestamp = this._mapUserIdToHereGoneAndTimestamp.get(userId);
		if(!hereAndTimestamp){
			return;
		}
		const [here, hgTimestamp] = hereAndTimestamp;
		if(hgTimestamp>=timestamp)return;
		if(!here)return;
		this._userWentOffline(userId, timestamp);
	}
	_handleUserJoined({userId, timestamp}){
		const userProfileSummary = UserProfileSummarysManager.instance.getUserProfileSummaryViewModel(userId);
		if(this._mapUserIdToUserProfileSummary.has(userProfileSummary.userId)){
			return;
		}
		this._mapUserIdToUserProfileSummary.set(userProfileSummary.userId, userProfileSummary);
		userProfileSummary.addEventListener('clicked', this._handleClicked);			
		userProfileSummary.whenLoaded().then(()=>{
			this._addUser(userProfileSummary);
		})
		.catch(console.error);
	}
	_handleUserLeft({userId, timestamp}){
		const userProfileSummary = this._mapUserIdToUserProfileSummary.get(userId);
		if(isNullOrUndefined(userProfileSummary))
			return;
		userProfileSummary.removeEventListener('clicked', this._handleClicked);
		userProfileSummary.removeEventListener('onlineStatusChanged', this._handleUserOnlineStatusChanged);
		const removeIndex = this._users.indexOf(userProfileSummary);
		if(removeIndex<0)
			throw new Error('This should never happen, something went wrong');
		this._users.splice(removeIndex, 1);
		this._mapUserIdToUserProfileSummary.delete(userId);
		this._mapUserIdToHereGoneAndTimestamp.delete(userId);
		
		this._recentlyOnlinesFirstBuffer.delete(userId);
		this._recentlyOnlinesSecondBuffer.delete(userId);
		this._mapUserIdToUserProfileSummary.get(userId)?.removeRecentlyOnlineScope(OnlineScopeTypes.Room, this._conversationId);
		this.dispatchEvent({type:'removeUser', index:removeIndex});
	}
	_handleEnteredRoom({onlineUserIds, timestamp, info, onlineRecentlyFirstBufferUserIds,
		onlineRecentlySecondBufferBufferUserIds, onlineRecentlyLastBufferSwitch}){
		const {joinedUsers} = info;
		const newJoinedUsers = joinedUsers
			?.filter(u=>!isNullOrUndefined(u))
			.filter(u=>!this._mapUserIdToUserProfileSummary.has(u));
		if(newJoinedUsers.length<1)return;
		const userProfileSummarysToAdd = newJoinedUsers.map(userId=>{
			const userProfileSummary = UserProfileSummarysManager.instance.getUserProfileSummaryViewModel(userId);
			this._mapUserIdToUserProfileSummary.set(userProfileSummary.userId, userProfileSummary);
			userProfileSummary.addEventListener('clicked', this._handleClicked);
			userProfileSummary.addEventListener('onlineStatusChanged', this._handleUserOnlineStatusChanged);
			return userProfileSummary;
		});
		const toLoad = userProfileSummarysToAdd.filter(u=>!u.loaded);
		const whenLoaded = ()=>{
			const loadeds = userProfileSummarysToAdd.filter(u=>u.loaded);
			loadeds.sort(this.filters.compare);
			loadeds.forEach(this._addUser);
			this._bulkUpdateOnlines(onlineUserIds, timestamp);
			this._bulkUpdateRecentlyOnlines({
				onlineRecentlyFirstBufferUserIds,
				onlineRecentlySecondBufferBufferUserIds,
				onlineRecentlyLastBufferSwitch
			});
			this._loadingHandleInitialize.dispose();
		};
		if(toLoad.length<1)
		{
			whenLoaded();
			return;
		}
		Promise.allSettled(toLoad.map(t=>t.whenLoaded())).then(whenLoaded).catch(console.error);
	}
	_handleUserOnlineStatusChanged({sender, onlineStatus}){
		this._repositionUser(sender);
	}
	_repositionUser(userProfileSummary){
		const oldIndex = this._users.indexOf(userProfileSummary);
		if(oldIndex<0){
			console.error(new Error('Something went very wrong'));
			return;
		}
		this._users.splice(oldIndex, 1);
		const newIndex = this._users.length<=0?0:BinarySearch.binarySearch({
			items:this._users, 
			compare:existingUser=>this._filters.compare(userProfileSummary, existingUser)//(existingUser)=>this._compare(existingUser, userProfileSummary)
		});
		const append = newIndex>=this._users.length;
		if(append)
			this._users.push(userProfileSummary);
		else
			this._users.splice(newIndex, 0, userProfileSummary);
		this.dispatchEvent({type:'repositionUser', user:userProfileSummary, append, oldIndex, newIndex});
	}
	_addUser(userProfileSummary){
		const insertIndex = this._users.length<=0?0:BinarySearch.binarySearch({
			items:this._users, 
			compare:existingUser=>this._filters.compare(userProfileSummary, existingUser)//(existingUser)=>this._compare(existingUser, userProfileSummary)
		});
		const append = insertIndex>=this._users.length;
		if(append)
			this._users.push(userProfileSummary);
		else
			this._users.splice(insertIndex, 0, userProfileSummary);
		this.dispatchEvent({type:'addUser', user:userProfileSummary, append, index:insertIndex});
	}
	_bulkUpdateOnlines(onlineUserIds, timestamp){
		if(!onlineUserIds){
			this._mapUserIdToHereGoneAndTimestamp.forEach(([here, hgTimestamp],userId)=>{
				if(timestamp<=hgTimestamp)
					return;
				this._userWentOffline(userId, timestamp);
			});
			return;
		}
		onlineUserIds?.forEach(userId=>{
			const hereAndTimestamp = this._mapUserIdToHereGoneAndTimestamp.get(userId);
			if(hereAndTimestamp){
				const [here, hgTimestamp]= hereAndTimestamp;
				if(timestamp<=hgTimestamp){
					return;
				}
				if(here)return;
				this._userCameOnline(userId, timestamp);
				return;
			}
			this._userCameOnline(userId, timestamp);
		});
		const userIdsOnlineSet = new Set(onlineUserIds);
		this._mapUserIdToHereGoneAndTimestamp.forEach(([here, hgTimestamp],userId)=>{
			if(timestamp<=hgTimestamp)
				return;
			if(userIdsOnlineSet.has(userId)){
				return;
			}
			this._userWentOffline(userId, timestamp);
		});
	}
	_bulkUpdateRecentlyOnlines({
				onlineRecentlyFirstBufferUserIds,
				onlineRecentlySecondBufferUserIds,
				onlineRecentlyLastBufferSwitch
			}){
		onlineRecentlyFirstBufferUserIds= new Set(onlineRecentlyFirstBufferUserIds)
		onlineRecentlySecondBufferUserIds= new Set(onlineRecentlySecondBufferUserIds);
		this._doAddRemoveRecentlyOnlineScopeForBufferPair(
			this._recentlyOnlinesFirstBuffer, this._recentlyOnlinesSecondBuffer, 
			onlineRecentlyFirstBufferUserIds, onlineRecentlySecondBufferUserIds
		);
		this._recentlyOnlinesFirstBuffer = onlineRecentlyFirstBufferUserIds;
		this._recentlyOnlinesSecondBuffer = onlineRecentlySecondBufferUserIds;
		this._scheduleRecentlyOnlineBufferSwitch(onlineRecentlyLastBufferSwitch);
	}
	_scheduleRecentlyOnlineBufferSwitch(onlineRecentlyLastBufferSwitch){	
		this._cancelScheduledBufferSwitch&&this._cancelScheduledBufferSwitch();
		let delayTillSwitch = Constants.Intervals.SWITCH_ONLINE_RECENTLY_BUFFERS + onlineRecentlyLastBufferSwitch -  new Date().getTime();
		if(delayTillSwitch<0){
			delayTillSwitch= 0;
		}
		else
		{ 
			if(delayTillSwitch>Constants.Intervals.SWITCH_ONLINE_RECENTLY_BUFFERS)
			{
				delayTillSwitch = Constants.Intervals.SWITCH_ONLINE_RECENTLY_BUFFERS;
			}
		}
		let cancelled = false, interval;
		this._cancelScheduledBufferSwitch = ()=>{
			cancelled = true;
			if(interval)
				clearInterval(interval);
		};
		setTimeout(()=>{
			if(cancelled)return;
			this._switchRecentlyOnlineBuffers();
			interval = setInterval(()=>{				
					if(cancelled)return;
					this._switchRecentlyOnlineBuffers();
				}, Constants.Intervals.SWITCH_ONLINE_RECENTLY_BUFFERS
			);
		}, delayTillSwitch);
	}
	_switchRecentlyOnlineBuffers(){
		this._doAddRemoveRecentlyOnlineScopeForBufferPair(
			this._recentlyOnlinesFirstBuffer, this._recentlyOnlinesSecondBuffer, null,
			this._recentlyOnlinesFirstBuffer
		);
		this._recentlyOnlinesSecondBuffer = this._recentlyOnlinesFirstBuffer;
		this._recentlyOnlinesFirstBuffer = new Set();
	}
	_doAddRemoveRecentlyOnlineScopeForBufferPair(existings, existings2, news, news2){
		let toRemove = new Set([...existings, ...existings2]);
		const added = new Set();
		news?.forEach(userId=>{
			toRemove?.delete(userId);
			if(existings.add(userId)){
				if(!existings2.has(userId)){
					added.add(userId);
				}
			}
		});
		news2?.forEach(userId=>{
			toRemove?.delete(userId);
			if(existings2.add(userId)){
				if(!existings.has(userId)){
					added.add(userId);
				}
			}
		});
		toRemove?.forEach(userId=>{
			this._mapUserIdToUserProfileSummary.get(userId)?.removeRecentlyOnlineScope(OnlineScopeTypes.Room, this._conversationId);
		});
		added.forEach(userId=>{
			this._mapUserIdToUserProfileSummary.get(userId)?.addRecentlyOnlineScope(OnlineScopeTypes.Room, this._conversationId);
		});
	}
	_userWentOffline(userId, timestamp){		
		this._mapUserIdToHereGoneAndTimestamp.set(userId, [false, timestamp]);
		const userSummary = this._mapUserIdToUserProfileSummary.get(userId);
		this._recentlyOnlinesFirstBuffer.add(userId);
		if(userSummary){
			userSummary.removeOnlineScope(OnlineScopeTypes.Room, this._conversationId);
			userSummary.addRecentlyOnlineScope(OnlineScopeTypes.Room, this._conversationId);
		}
	}
	_userCameOnline(userId, timestamp){
		this._mapUserIdToHereGoneAndTimestamp.set(userId, [true, timestamp]);
		const userSummary = this._mapUserIdToUserProfileSummary.get(userId);
		userSummary?.addOnlineScope(OnlineScopeTypes.Room, this._conversationId);
		if(this._recentlyOnlinesFirstBuffer.delete(userId)||this._recentlyOnlinesSecondBuffer.delete(userId)){
			userSummary.removeRecentlyOnlineScope(OnlineScopeTypes.Room, this._conversationId);
		}
	}
	_handleClicked({user, position}){
		UserPopupMenuViewModel.show(user, position);
	}
	_getCompare({sortType, ascendingElseDescending}){
		switch(sortType){
			case SortType.Username:
				return ascendingElseDescending?this._compareUsernameAscending:this._compareUsernameDescending;
			case SortType.Online:
				return ascendingElseDescending?this._compareOnlineAscending:this._compareOnlineDescending;
			default:
				throw new Error('Not implemented');
		}
	}
	_compareUsernameAscending(a, b){
		return (a.username?a.username.localeCompare(b.username):0);
	}
	_compareUsernameDescending(a, b){
		return -(a.username?a.username.localeCompare(b.username):0);
	}
	_compareOnlineAscending(a, b, getChildCompare){
		const aO = a.onlineStatus;
		const bO = b.onlineStatus;
		switch(aO){
			case OnlineStatus.Online:				
				switch(bO){
					case OnlineStatus.Online:
						return getChildCompare()(a, b);
					
					case OnlineStatus.RecentlyOnline:
					case OnlineStatus.Offline:
						default:
						return -1;
					
				}
				break;
			case OnlineStatus.RecentlyOnline:				
				switch(bO){
					case OnlineStatus.Online:
						return 1;
					case OnlineStatus.RecentlyOnline:
						return getChildCompare()(a, b);
					case OnlineStatus.Offline:
						default:
						return -1;
					
				}
				break;
			case OnlineStatus.Offline:				
			default:
				switch(bO){
					case OnlineStatus.Online:
					case OnlineStatus.RecentlyOnline:
						return 1;
					case OnlineStatus.Offline:
					default:
						return getChildCompare()(a, b);
					
				}
				break;
		}
	}
	_compareOnlineDescending(a, b, index){
		return -this._compareOnlineAscending(a, b, index);
	}
	dispose(){
		const getUser = (userId)=>this._mapUserIdToUserProfileSummary.get(userId);
		this._mapUserIdToHereGoneAndTimestamp.keys().forEach(userId=>
			getUser(userId)?.removeOnlineScope(OnlineScopeTypes.Room, this._conversationId)
		);
		this._recentlyOnlinesFirstBuffer.forEach(userId=>
			getUser(userId)?.removeRecentlyOnlineScope(OnlineScopeTypes.Room, this._conversationId)
		);
		this._recentlyOnlinesSecondBuffer.forEach(userId=>
			getUser(userId)?.removeRecentlyOnlineScope(OnlineScopeTypes.Room, this._conversationId)
		);
		this._mapUserIdToUserProfileSummary.values().forEach(userProfileSummary=>{
			userProfileSummary.removeEventListener('clicked', this._handleClicked);
			userProfileSummary.removeEventListener('onlineStatusChanged', this._handleUserOnlineStatusChanged);
		});
		this._disposes.forEach(d=>d());
	}
}