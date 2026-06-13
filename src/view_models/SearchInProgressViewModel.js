import eventEnable from '../core/eventEnable';
import exposeBinding from '../mvvm/exposeBinding';
import enableAcceptBindings from '../mvvm/enableAcceptBindings';
import Snippet from '../models/Snippet';
import CompactSnippetViewModel from '../view_models/CompactSnippetViewModel';
import FrequencyLimitedCallback from '../core/FrequencyLimitedCallback';
import UrlParameters from '../urls/UrlParameters';
import API from '../api/API';
export default class SearchInProgressViewModel{
	constructor({searchVirtualSocket, snippetsViewModel, searchString}){
		eventEnable(this);
		enableAcceptBindings(this);
		this._searchString = searchString;
		this._snippetsViewModel = snippetsViewModel;
		this._searchVirtualSocket = searchVirtualSocket;
		this._handleFoundSnippet = this._handleFoundSnippet.bind(this);
		this._handleDoneSubsearch = this._handleDoneSubsearch.bind(this);
		this._handleSnippetToLoad = this._handleSnippetToLoad.bind(this);
		this._handleTooBusy = this._handleTooBusy.bind(this);
		this._handleDone = this._handleDone.bind(this);
		this._loadSnippet = this._loadSnippet.bind(this);
		this._setSnippets = this._setSnippets.bind(this);
		this._setDone = this._setDone.bind(this);
		this._setToBusy = this._setToBusy.bind(this);
		this._setBusy = this._setBusy.bind(this);
		this._setDoneSubsearch = this._setDoneSubsearch.bind(this);
		this.continueSearch = this.continueSearch.bind(this);
		this._dispatchSnippetsChanged = this._dispatchSnippetsChanged.bind(this);
		this.dispose = this.dispose.bind(this);
		searchVirtualSocket.addEventListener('foundsnippet', this._handleFoundSnippet);
		searchVirtualSocket.addEventListener('donesubsearch', this._handleDoneSubsearch);
		searchVirtualSocket.addEventListener('toobusy', this._handleTooBusy);
		searchVirtualSocket.addEventListener('done', this._handleDone);
		searchVirtualSocket.addEventListener('snippettoload', this._handleSnippetToLoad);
		this._mapSnippetIdToCompactSnippetViewModel = new Map();
		this._compactSnippetViewModels = [];
		this._tooBusy = false;
		this._done = false;
		this._doneSubsearch = false;
		this._busy = false;
		this._frequencyLimitedCallbackSnippetsChanged= new FrequencyLimitedCallback({frequencyHz:10});
		exposeBinding(this, 'snippets', ()=>this.snippets, this._setSnippets);
		exposeBinding(this, 'tooBusy', ()=>this.tooBusy, this._setTooBusy);
		exposeBinding(this, 'done', ()=>this.done, this._setDone);
		exposeBinding(this, 'busy', ()=>this.busy, this._setBusy);
		exposeBinding(this, 'doneSubsearch', ()=>this.doneSubsearch, this._setDoneSubsearch);
		exposeBinding(this, 'searchString', ()=>this.searchString);
		exposeBinding(this, 'activeInUI', ()=>this.activeInUI, (value)=>this.activeInUI= value);
	}
	get searchString(){
		return this._searchString;
	}
	get activeInUI(){
		return this._activeInUI;
	}
	set activeInUI(value){
		if(this._activeInUI===value)return;
		this._activeInUI = value;
		this.bindingsHandler.changed('activeInUI', value);
	}
	get snippets(){
		return this._compactSnippetViewModels;
	}
	_setSnippets(value){
		this._compactSnippetViewModels = value;
		this.bindingsHandler.changed('snippets', value);
	}
	get tooBusy(){
		return this._tooBusy;
	}
	_setToBusy(value){
		this._tooBusy = value;
		this.bindingsHandler.changed('tooBusy', value);
	}
	get done(){
		return this._done;
	}
	_setDone(value){
		this._done = value;
		this.bindingsHandler.changed('done', value);
	}
	get doneSubsearch(){
		return this._doneSubsearch;
	}
	_setDoneSubsearch(value){
		this._doneSubsearch = value;
		this.bindingsHandler.changed('doneSubsearch', value);
		/*if(value)
		setTimeout(()=>{
			if(!this._done){
				this.continueSearch();
			}
		}, 1000);*/
	}
	get busy(){
		return this._busy;
	}
	_setBusy(value){
		this._busy = value;
		this.bindingsHandler.changed('busy', value);
	}
	continueSearch(){
		if(this._disposed)return;
		//this._setDoneSubsearch(false);
		this._setBusy(true);
		this._searchVirtualSocket.continueSearch();
	}
	_handleFoundSnippet({snippetMessage}){
		if(this._disposed)return;
		this._setBusy(false);
		const existingCompactSnippetViewModel = this._mapSnippetIdToCompactSnippetViewModel.get(snippetMessage.id);
		if(existingCompactSnippetViewModel){
			existingCompactSnippetViewModel.updateSnippetMessage(snippetMessage);
			this._frequencyLimitedCallbackSnippetsChanged.trigger(this._dispatchSnippetsChanged);
			return;
		}
		const compactSnippetViewModel = new CompactSnippetViewModel({snippetMessage, callbackClicked:this._loadSnippet});
		this._mapSnippetIdToCompactSnippetViewModel.set(snippetMessage.id, compactSnippetViewModel);
		this._compactSnippetViewModels.push(compactSnippetViewModel);
		this._frequencyLimitedCallbackSnippetsChanged.trigger(this._dispatchSnippetsChanged);
	}
	_loadSnippet({id}){
		this._searchVirtualSocket.loadSnippet(id);
	}
	_dispatchSnippetsChanged(){
		this.bindingsHandler.changed('snippets', this._compactSnippetViewModels);
	}
	_handleDoneSubsearch(){
		this._setDoneSubsearch(true);
	}
	_handleTooBusy(){
		this._setToBusy(true);
	}
	_handleDone(){
		this._setToBusy(false);
		this._setBusy(false);
		this._setDone(true);
	}
	_handleSnippetToLoad({snippetMessage}){
		this._snippetsViewModel.addFromMessage(snippetMessage);
	}
	dispose(){
		if(this._disposed)return;
		this._disposed = true;
		this._searchVirtualSocket.removeEventListener('foundsnippet', this._handleFoundSnippet);
		this._searchVirtualSocket.removeEventListener('donesubsearch', this._handleDoneSubsearch);
		this._searchVirtualSocket.removeEventListener('toobusy', this._handleTooBusy);
		this._searchVirtualSocket.removeEventListener('done', this._handleDone);
		this._searchVirtualSocket.removeEventListener('snippettoload', this._handleSnippetToLoad);
		this.myBindings?.dispose();
		Array.from(this.snippets).forEach(entry=>entry.dispose);
		this._searchVirtualSocket.dispose();
		this.dispatchEvent({type:'dispose', model:this});
	}
}