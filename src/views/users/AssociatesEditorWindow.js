import i from '../../ui_core/i';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory'; 
import GenericWindow from '../../window/GenericWindow';
import E from '../../ui_core/E';
import _createImageButton  from '../../ui_core/_createImageButton';
import AssociateEntryType  from '../../enums/AssociateEntryType';
import _createButton  from '../../ui_core/_createButton';
import isNullOrUndefined   from '../../core/isNullOrUndefined';
import AssociatesMenu  from './AssociatesMenu';
import AssociatesEditor  from './AssociatesEditor';
import AddAssociates  from './AddAssociates';
import AssociateEntries  from './AssociateEntries';
import UserProfile   from './UserProfile';
import './AssociatesEditorWindow.css';
export default class AssociatesEditorWindow{
	constructor({model}){
		this._model = model;
		this._element = E.div('associates-editor-window');
		this.dispose= this.dispose.bind(this);
		this._windowVisibleChanged= this._windowVisibleChanged.bind(this);
		this._handleShowing= this._handleShowing.bind(this);
		this._window = new GenericWindow({
			name:'Associates',
			minimized:false, maximized:false, 
			minimizable:false, maximizable:true, closeable:true, 
			minimizeOnClose:true, resizable:true, dragable:true, 
			parentElement:document.body, element:this._element, 
			toggleMaximizeOnDoubleClick:true,
			removeElementHandledExternally:false, minimizeIcon:i('Minimize'),
			maximizeIcon:i('Maximize'), closeIcon:i('Close'),
			startPosition:null,
			minWidth:200, maxWidth:10000, minHeight:200, maxHeight:10000,
			defaultWidth:500, defaultHeight:300
		});
		this._tabElement = this._window.getTabElement();
		this._mainElement = this._window.getMainElement();
		this._associatesEditor = new AssociatesEditor({model, element:this._element, mainElement:this._mainElement});
		
		model.addEventListener('showing', this._handleShowing);
	}
	get element(){
		return this._element;
	}
	dispose(){
		this._associatesEditor.dispose();
		this._window.dispose();
	}
	_windowVisibleChanged(value){
		if(value){
			this._window.unminimize();
			this._window.bringToFront();
			return;
		}
		this._window.minimize();
	}
	_handleShowing(){
		this._window.unminimize();
		this._window.bringToFront();
	}
}