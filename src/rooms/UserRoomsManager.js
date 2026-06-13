import isNullOrUndefined from '../core/isNullOrUndefined';
import eventEnable from '../core/eventEnable';
import exposeBinding from '../mvvm/exposeBinding';
import RoomSummaryViewModel from '../view_models/echat/RoomSummaryViewModel';
import GroupFetchingCache from '../api/GroupFetchingCache';
import UserRoomsOperation from '../enums/UserRoomsOperation';
import Constants from '../constants/ClientOnly';
import RoomActivity from '../messages/RoomActivity';
const MAX_N_SUMMARYS_CACHED = 1000;
let instance;
export default class UserRoomsManager{
	static get instance(){
		if(isNullOrUndefined(instance))
			throw new Error('Not initialized');
		return instance;
	}
	static initialize(params){
		if(!isNullOrUndefined(instance))
			throw new Error('Already Initialized');
		instance = new UserRoomsManager(params);
		return instance;
	}
	constructor({api}){
		eventEnable(this);
		this._api = api;
		this.getEntries = this.getEntries.bind(this);
		this.setPinned = this.setPinned.bind(this);
		this.getPinned = this.getPinned.bind(this);
		this.getDefaultRoomConversationId = this.getDefaultRoomConversationId.bind(this);
		this._loadPinned = this._loadPinned.bind(this);
		this._handleModifyUserRooms = this._handleModifyUserRooms.bind(this);
		this._setPinned = this._setPinned.bind(this);
		this._mapOperationToEntries = new Map();
		exposeBinding(this, 'pinneds', ()=>this.pinneds);
		api.addEventListener('modifyUserRooms', this._handleModifyUserRooms);
	}
	get pinneds(){
		return this._pinneds;
	}
	getDefaultRoomConversationId(){
		const hasEntry = (e)=>!(isNullOrUndefined(e)||e.length<1);
		return this.getEntries({operation:UserRoomsOperation.Recent, forceReload:true}).then((recents)=>{
			if(hasEntry(recents)){
				return recents[0];
			}
			return this.getEntries({operation:UserRoomsOperation.Popular, forceReload:true}).then((populars)=>{
				if(hasEntry(populars)){
					return populars[0].conversationId;
				}
				return Constants.DEFAULT_ROOM_ID;
			});
		});
	}
	getEntries({operation, forceReload}){
		if(isNullOrUndefined(forceReload))
			forceReload = true;
		if(operation===UserRoomsOperation.Pinned){
			if(this._pinneds){
				return Promise.resolve(Array.from(this._pinneds));
			}
			return this._loadPinned()
			.then(()=>this._pinneds?Array.from(this._pinneds):null);
		}
		let entries;
		if(!forceReload){
			entries = this._mapOperationToEntries.get(operation);
			if(entries){
				return Promise.resolve(entries);
			}
		}
		return this._api.getUserRooms({operation}).then(res=>{
			const {entriesSerialized} = res;
			if(!entriesSerialized||entriesSerialized==='null'){
				entries = [];
			}
			else{
				entries =  JSON.parse(entriesSerialized);
				if(operation===UserRoomsOperation.Popular){
					entries = entries?.map(RoomActivity.fromJSON);
				}
			}
			if(operation!==UserRoomsOperation.Popular){
				entries.reverse();
			}
			if(isNullOrUndefined(operation)){
				throw new Error('operation was null or undefined');
			}
			this._mapOperationToEntries.set(operation, entries);
			return entries;
		});
	}
	setPinned(conversationId, addElseRemove){
		this._setPinned(conversationId, addElseRemove);           
		this._api.modifyUserRooms({
			conversationId, 
			addElseRemove, 
			operations:[UserRoomsOperation.Pinned]})
		.catch(console.error);
	}
	getPinned(conversationId){
		if(this._pinneds){
			return Promise.resolve(this._pinneds.has(conversationId));
		}
		return this._loadPinned()
		.then(()=>this._pinneds?.has(conversationId)).catch(console.error);
	}
	_loadPinned(){
		return this._api.getUserRooms({operation:UserRoomsOperation.Pinned}).then(({
			entriesSerialized
		})=>{
			if(!entriesSerialized||entriesSerialized.length<1)return null;
			this._pinneds = new Set(JSON.parse(entriesSerialized).reverse());
			this.bindingsHandler.changed('pinneds', this._pinneds);
		});
	}
	_handleModifyUserRooms(params) {
		const{ operations, addElseRemove, conversationId } = params;
		operations.forEach(operation => {
			if(operation === UserRoomsOperation.Pinned){
					this._setPinned(conversationId, addElseRemove);
					return;
			}
			let entries = this._mapOperationToEntries.get(operation);
			if(isNullOrUndefined(entries))return;
			const index = entries.indexOf(conversationId);
			if(addElseRemove)
			{
				if(index>=0)return;
				entries.push(conversationId);
			}
			else
			{
				if(index<0)return;
				entries.splice(index, 1);
			}
		});
	}
	_setPinned(conversationId, addElseRemove){
		this.dispatchEvent({type:'pinnedChanged', conversationId, pinned:addElseRemove});
		const pinneds = this._pinneds;
		if(!pinneds)return;
		if(addElseRemove)
			pinneds.add(conversationId);
		else
			pinneds.delete(conversationId);
		this.bindingsHandler.changed('pinneds', pinneds);
	}
}