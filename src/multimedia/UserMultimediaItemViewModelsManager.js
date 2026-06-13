import isNullOrUndefined from '../core/isNullOrUndefined';
import UserMultimediaItemViewModel from '../view_models/multimedia/UserMultimediaItemViewModel';
let instance;
export default class UserMultimediaItemViewModelsManager{
	static get instance(){
		if(isNullOrUndefined(instance))
			throw new Error('Not Initialized');
		return instance;
	}
	static initialize({api}){
		if(!isNullOrUndefined(instance))
			throw new Error('Already Initialized');
		instance = new UserMultimediaItemViewModelsManager({api});
		return instance;
	}
	constructor({api}){
		this.create = this.create.bind(this);
		this.listenForNew = this.listenForNew.bind(this);
		this._addDisposeHandler = this._addDisposeHandler.bind(this);
		this._handleMultimediaMetadataUpdate = this._handleMultimediaMetadataUpdate.bind(this);
		this._handleMultimediaDelete = this._handleMultimediaDelete.bind(this);
		this._handleMultimediaStatusUpdate = this._handleMultimediaStatusUpdate.bind(this);
		this._mapMultimediaTokenToMultimediaItems = new Map();
		this._mapUserIdToNewMultimediaListeners = new Map();
		api.addEventListener('multimediaMetadataUpdate', this._handleMultimediaMetadataUpdate);
		api.addEventListener('multimediaDelete', this._handleMultimediaDelete);
		api.addEventListener('multimediaStatusUpdate', this._handleMultimediaStatusUpdate)
	}
	create(userMultimediaItem){
		const multimediaToken = userMultimediaItem.multimediaToken;
		let viewModels = 
			this._mapMultimediaTokenToMultimediaItems.get(multimediaToken);
		if(isNullOrUndefined(viewModels))
		{	viewModels = [];
			this._mapMultimediaTokenToMultimediaItems.set(multimediaToken, viewModels);
		}
		const userMultimediaItemViewModel = new UserMultimediaItemViewModel(userMultimediaItem);
		viewModels.push(userMultimediaItemViewModel);
		this._addDisposeHandler(userMultimediaItemViewModel);
		return userMultimediaItemViewModel;
	}
	listenForNew(userId, callback){
		let listeners = this._mapUserIdToNewMultimediaListeners.get(userId);
		if(isNullOrUndefined(listeners)){
			listeners = [];
			this._mapUserIdToNewMultimediaListeners.set(userId, listeners);
		}
		listeners.push(callback);
		return ()=>{
			const index = listeners.indexOf(callback);
			if(index<0)return;
			listeners.splice(index, 1);
			if(listeners.length<1){
				this._mapUserIdToNewMultimediaListeners.delete(userId);
			}
		};
	}
	_addDisposeHandler(viewModel){
		let dispose;
		dispose = ()=>{
			viewModel.removeEventListener('dispose', dispose);
			const multimediaToken = viewModel.multimediaToken;
			const viewModels = this._mapMultimediaTokenToMultimediaItems.get(multimediaToken);
			const index = viewModels.indexOf(viewModel);
			if(index>=0){
				viewModels.splice(index, 1);
			}
			else{
				console.error(new Error('SOMETHING WENT VERY WRONG'));
			}
			if(viewModels.length<1)
			{
				this._mapMultimediaTokenToMultimediaItems.delete(multimediaToken);
			}
		};
		viewModel.addEventListener('dispose', dispose);
	}
	_handleMultimediaMetadataUpdate({userMultimediaItem, multimediaType}){
		const {multimediaToken}=userMultimediaItem;
		const viewModels = this._mapMultimediaTokenToMultimediaItems.get(multimediaToken);
		viewModels?.forEach(v=>v.metadataUpdate(userMultimediaItem));
		const listenersForUser = this._mapUserIdToNewMultimediaListeners.get(userMultimediaItem.userId);
		if(isNullOrUndefined(listenersForUser)){
			return;
		}
		const create = ()=>this.create(userMultimediaItem);
		listenersForUser.forEach(l=>l(multimediaType, userMultimediaItem, create));
	}
	_handleMultimediaDelete({multimediaToken}){
		const viewModels = this._mapMultimediaTokenToMultimediaItems.get(multimediaToken);
		if(isNullOrUndefined(viewModels))return;
		viewModels.forEach(i=>i.dispose());
		this._mapMultimediaTokenToMultimediaItems.delete(multimediaToken);
	}
	_handleMultimediaStatusUpdate(message){
		const {multimediaToken, status} = message;
		const viewModels = this._mapMultimediaTokenToMultimediaItems.get(multimediaToken);
		if(!isNullOrUndefined(viewModels)){
			viewModels.forEach(v=>v.status = status);
			return;
		}
	}
}