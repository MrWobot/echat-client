import i from '../ui_core/i';
import './AccountWindow.css';
import PropertyBindingFactory from '../mvvm/PropertyBindingFactory'; 
import GenericWindow from '../window/GenericWindow';
import TabPanel from '../tippler_ui/TabPanel';
import AccountButton from '../components/AccountButton';
import E from '../ui_core/E';
import _createImageButton  from '../ui_core/_createImageButton';
import _createButton  from '../ui_core/_createButton';
import ClickedOffManager  from '../ui_core/ClickedOffManager';
import isNullOrUndefined  from '../core/isNullOrUndefined';
import Snippets from './Snippets';
import SearchWindows from './SearchWindows';
import LoginWindow from './LoginWindow';
import Users from './Users';
import BottomControls from './BottomControls';
import SnippetConnections from './SnippetConnections';
import SnippetActionDisplay from './SnippetActionDisplay';
import SnippetConnectionPairEditorWindow from './SnippetConnectionPairEditorWindow';
import MainControls from './MainControls';
export default class Root{
	constructor({rootViewModel}){
		this._loggedInChanged= this._loggedInChanged.bind(this);
		
		const appElement = document.createElement('div');
		appElement.classList.add('core-ui');
		appElement.classList.add('noselect');
		const headerElement = document.createElement('div');
		headerElement.classList.add('App-header');
		const metaElement = document.createElement('meta');
		metaElement.name = 'viewport';
		metaElement.content='width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=0';
		headerElement.appendChild(metaElement);
		appElement.appendChild(headerElement);
		const viewsElement = document.createElement('div');
		viewsElement.classList.add('views');
		appElement.appendChild(viewsElement);
		this._element = document.getElementById('root')
		this._element.appendChild(appElement);
		
		
		
		this._mainControls = new MainControls({model:rootViewModel.mainControls});
		this._snippets = new Snippets({model:rootViewModel.snippets});
		this._searchWindows = new SearchWindows({element:this._snippets.element,
			searchesViewModel:rootViewModel.searches});
		this._bottomControls = new BottomControls({snippetsViewModel:rootViewModel.snippets});
		this._snippetConnections = new SnippetConnections({snippetsElement:this._snippets.element});
		this._snippetConnectionPairEditorWindow = new SnippetConnectionPairEditorWindow({});
		this._loginWindow = new LoginWindow({model:rootViewModel.authentication});
		viewsElement.appendChild(this._mainControls.element);
		viewsElement.appendChild(this._snippets.element);
		viewsElement.appendChild(this._bottomControls.element);
		this._snippetActionDisplay= new SnippetActionDisplay({snippetsViewModel:rootViewModel.snippets, outerElement:viewsElement});
		viewsElement.appendChild(this._snippetActionDisplay.element);
		
		PropertyBindingFactory.standard(this, rootViewModel, 'loggedIn', this._loggedInChanged);
		PropertyBindingFactory.carryOverChildViewModelAsChildView(this, rootViewModel, 'associates', 
			(associatesViewModel)=>new Associates({associatesViewModel}));
	}
	_loggedInChanged(value){
		if(value){
			this._element.classList.add('logged-in');
			this._element.classList.remove('not-logged-in');
			return;
		}
		this._element.classList.remove('logged-in');
		this._element.classList.add('not-logged-in');
	}
	get element(){
		return this._element;
	}
}