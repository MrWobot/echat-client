import exposeBinding from '../../mvvm/exposeBinding';
import exposeMethod from '../../mvvm/exposeMethod';
import eventEnable from '../../core/eventEnable';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import arrayCompare from '../../core/arrayCompare';
import filterString from '../../core/filterString';
import Handles from '../../core/Handles';
import WhenFinishedModifying from '../../core/WhenFinishedModifying';
import HashTagScopeTypes from '../../enums/HashTagScopeTypes';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import MentionViewModel from './MentionViewModel';
import buildMessageGroupHandling from './buildMessageGroupHandling';
import buildMessageLoading from './buildMessageLoading';
import IgnoresManager from '../../ignores/IgnoresManager';
import Constants from '../../constants/Generated';
import HashTagSearchMenuChatRoomMessagesViewModel from './HashTagSearchMenuChatRoomMessagesViewModel';
import HashTagSearchMenuChatRoomsViewModel from './HashTagSearchMenuChatRoomsViewModel';
export default class HashTagSearchViewModel{
	constructor({api, goToMessage, showRoom}){
		eventEnable(this);
		this._goToMessage = goToMessage;
		this._showRoom = showRoom;
		this._api = api;
		eventEnable(this);
		this._nSearchOperationCount = 0;
		const disposes = (this._disposes = []);
		this.clear = this.clear.bind(this);
		this._updateClearVisible= this._updateClearVisible.bind(this);
		this._doSearch = this._doSearch.bind(this);
		this._flashMaxLengthWarning = this._flashMaxLengthWarning.bind(this);
		this.dispose = this.dispose.bind(this);
		//this._showRoomMessage = this._showRoomMessage.bind(this);
		this._dispatchResizeScroller = this._dispatchResizeScroller.bind(this);
		this._scopeTypes = [{text:'Messages', value:HashTagScopeTypes.ChatRoomMessage}, {text:'Rooms', value:HashTagScopeTypes.ChatRoom}];
		this._messages = new HashTagSearchMenuChatRoomMessagesViewModel({showRoom, goToMessage});
		this._chatRooms = new HashTagSearchMenuChatRoomsViewModel({showRoom});
		this._mapScopeTypeToChild = new Map();
		[
			[HashTagScopeTypes.ChatRoomMessage, this._messages], 
			[HashTagScopeTypes.ChatRoom, this._chatRooms]
		].forEach(c=>{
			this._mapScopeTypeToChild.set(c[0], c[1]);
			disposes.push(c.dispose);
		});
		this._searchText = null;
		this._scopeTypesToSearch = null;
		this._whenFinishedModifying = new WhenFinishedModifying({
			delay:1000, callback:this._doSearch});
		exposeBinding(this, 'searchText', ()=>this.searchText, (value)=>this.searchText = value);
		exposeBinding(this, 'scopeTypesToSearch', ()=>this.scopeTypesToSearch, (value)=>this.scopeTypesToSearch = value);
		exposeBinding(this, 'scopeTypes', ()=>this.scopeTypes);
		exposeBinding(this, 'clearVisible', ()=>this.clearVisible);
		exposeBinding(this, 'busy', ()=>this.busy);
		this._busyHandles = new Handles({
			onChange:(value)=>this.bindingsHandler.changed('busy', value)
		});
	}
	get busy(){
		return this._busyHandles.taken;
	}
	get messages(){
		return this._messages;
	}
	get chatRooms(){
		return this._chatRooms;
	}
	get searchText(){
		return this._searchText;
	}
	set searchText(value){
		let filtered = filterString(value, c=>Constants.HashTags.ALLOWED_CHARACTERS_STRING_LITERAL.indexOf(c)>=0);
		if(!isNullOrUndefined(filtered)&&filtered.length>Constants.HashTags.MAX_LENGTH){
			filtered = filtered.substr(0, Constants.HashTags.MAX_LENGTH);
			this._flashMaxLengthWarning();
		}
		if(this._searchText===value)return;
		this._searchText = filtered;
		console.log(filtered);
		this.bindingsHandler.changed('searchText', filtered);
		this._updateClearVisible();
		this._whenFinishedModifying.trigger();
	}
	get scopeTypes(){
		return this._scopeTypes;
	}
	get scopeTypesToSearch(){
		return this._scopeTypesToSearch;
	}
	set scopeTypesToSearch(value){
		if(arrayCompare(this._scopeTypesToSearch, value))return;
		this._scopeTypesToSearch = value;
		this.bindingsHandler.changed('scopeTypesToSearch', value);
		this._updateClearVisible();
		this.bindingsHandler.changed('chatRoomMessagesVisible', this.chatRoomMessagesVisible);
		this.bindingsHandler.changed('chatRoomsVisible', this.chatRoomsVisible);
		this._whenFinishedModifying.now();
		this._dispatchResizeScroller();
	}
	get clearVisible(){
		return this._clearVisible;
	}
	_updateClearVisible(){
		const {searchText, scopeTypesToSearch}=this;
		const newClearVisible = (!isNullOrUndefined(searchText)&&searchText.length>0)||(!isNullOrUndefined(scopeTypesToSearch)&&scopeTypesToSearch.length>0);
		if(newClearVisible===this._clearVisible)return;
		this._clearVisible = newClearVisible;
		this.bindingsHandler.changed('clearVisible', newClearVisible);
	}
	_doSearch(){
		const nSearchOperation = this._nSearchOperationCount++;
		let {searchText, scopeTypesToSearch}=this;
		if(isNullOrUndefined(searchText)||searchText.length<1)return;
		const busyHandle = this._busyHandles.take();
		try
		{
			if(isNullOrUndefined(scopeTypesToSearch)||scopeTypesToSearch.length<1){
				scopeTypesToSearch = this.scopeTypes.map(i=>i.value);
			}
			this._api.searchTagsMultipleScopeTypes({tag:searchText, scopeTypes:scopeTypesToSearch, allowPartialMatches:true, maxNEntriesPerScopeType:50})
			.then(({results})=>{
				if(isNullOrUndefined(results)){
					busyHandle.dispose();
					return;
				}
				if(!isNullOrUndefined(this._nSearchOperationCompletedDoSearchFor)
					&&(this._nSearchOperationCompletedDoSearchFor>nSearchOperation)){
						busyHandle.dispose();
						return;
				}
				this._nSearchOperationCompletedDoSearchFor = nSearchOperation;
				const promises = results.map(r=>{
					return this._mapScopeTypeToChild.get(r.scopeType)?.handleResult(r, nSearchOperation);
				});
				Promise.allSettled(promises)
				.then(()=>{
					this._dispatchResizeScroller();
					busyHandle.dispose();
				})
				.catch(err=>{
					busyHandle.dispose();
					console.error(err);
				});
			})
			.catch(console.error);
		}
		catch(err){
			busyHandle.dispose();
			console.error(err);
		}
	}
	_flashMaxLengthWarning(){
		
	}
	_dispatchResizeScroller(){
		this.dispatchEvent({type:'resizeScroller'});
	}
	clear(){
		this.searchText = null;
		this.scopeTypesToSearch = null;
		this._mapScopeTypeToChild.forEach(child=>child.clear());
		setTimeout(()=>this.dispatchEvent({type:'clear'}), 0);
		this._dispatchResizeScroller();
	}/*
	_showRoomMessage({conversationId, messageId}){
		const room = this._showRoom(conversationId);
		if(!isNullOrUndefined(messageId))
			room.goToMessage(messageId);
		this.visible = false;
	}*/
	dispose(){
		
	}
}