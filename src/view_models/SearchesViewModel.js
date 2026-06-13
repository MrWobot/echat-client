import eventEnable from '../core/eventEnable';
import exposeBinding from '../mvvm/exposeBinding';
import enableAcceptBindings from '../mvvm/enableAcceptBindings';
import Snippet from '../models/Snippet';
import UrlParameters from '../urls/UrlParameters';
import SearchViewModel from './SearchViewModel';
import API from '../api/API';
import SearchInProgressViewModel from './SearchInProgressViewModel';
export default class SearchesViewModel{//NOW BELONGS TO SINGLE SEARCH WINDOW
	static get instance(){
		return SearchesViewModel.instance;
	}
	get entries(){
		return this._entries;
	}
	constructor({snippetsViewModel}){
		enableAcceptBindings(this);
		this._snippetsViewModel = snippetsViewModel;
		const defaultUserSearchViewModel = new SearchViewModel({snippetsViewModel, fixed:true});
		this._entries= [defaultUserSearchViewModel];
		this.addSearchViewModel= this.addSearchViewModel.bind(this);
		this._addHandleForSearchViewModelDisposed= this._addHandleForSearchViewModelDisposed.bind(this);
		exposeBinding(this, 'entries', ()=>this.entries);
		SearchesViewModel._instance = this;
	}
	addSearchViewModel(searchViewModel){
		this._entries.push(searchViewModel);	
		this._addHandleForSearchViewModelDisposed(searchViewModel);
		this.bindingsHandler.changed('entries', this._entries);
	}
	_addHandleForSearchViewModelDisposed(searchViewModel){
		let searchViewModelDisposed = null;
		searchViewModelDisposed = ()=>{
			searchViewModel.removeEventListener('dispose', searchViewModelDisposed);
			const index = this._entries.indexOf(searchViewModel);
			if(index<0)return;
			this._entries.splice(index, 1);
			this.bindingsHandler.changed('entries', this._entries);
		};
		searchViewModel.addEventListener('dispose', searchViewModelDisposed);
	}
}