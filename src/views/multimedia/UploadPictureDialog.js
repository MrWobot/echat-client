import UploadMultimediaItemDialogBase from './UploadMultimediaItemDialogBase';
import i from '../../ui_core/i';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import E from '../../ui_core/E';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import Cropper from '../../components/cropper/Cropper';
import Checkbox from '../../tippler_ui/Checkbox';
import _addElseRemoveClass from '../../ui_core/_addElseRemoveClass';
import './UploadPictureDialog.scss';
let instance;
export default class UploadPictureDialog extends UploadMultimediaItemDialogBase{
	static initialize({model}){
		if(!isNullOrUndefined(instance))
			throw new Error('Already Initialized');
		instance = new UploadPictureDialog({model});
	}
	constructor({model}){
		super({model, className:'upload-picture-dialog', title:'Upload Picture'});
		const disposes = this._disposes;
		this.dispose = this.dispose.bind(this);
		this._imgChanged = this._imgChanged.bind(this);
		this._cropper = new Cropper({
			aspectRatio:1, 
			callbackCroppingRectangleChanged:(croppingRectangle)=>this._propertyBindingCroppingRectangle.set(croppingRectangle)
		});
		this._cropperElement = this._cropper.getElement();
		const innerElement = this._innerElement;
		innerElement.insertBefore(this._cropperElement, this._innerElement.childNodes[0]);
		this._checkboxSetAsMain = new Checkbox({
		  model,
		  className: 'set-as-main',
		  propertyNameValue: 'setAsMain',
		  text: 'Set as profile picture',
		  clickAllOver:true
		});
		const childNodes = innerElement.childNodes;
		innerElement.insertBefore(this._checkboxSetAsMain.element, childNodes[childNodes.length-1]);
		PropertyBindingFactory.standard(this, model, 'img', this._imgChanged);
		this._propertyBindingCroppingRectangle = PropertyBindingFactory.standard(this, model, 'croppingRectangle', ()=>{});
		PropertyBindingFactory.standard(this, model, 'aspectRatio', this._cropper.setAspectRatio);
		PropertyBindingFactory.standard(this, model, 'hasSetAsMain', (hasSetAsMain)=>_addElseRemoveClass(hasSetAsMain, 'has-set-as-main', this._menuElement));
		document.body.appendChild(this._element);
	}
	dispose(){
		this._cropper?.dispose();
		super.dispose();
	}
	_imgChanged(value){
		if(isNullOrUndefined(value)){
			this._cropper.hide();
			return;
		}
		this._cropperElement.style.height = `${this._element.offsetWidth * (value.height/value.width)}px`;
		this._cropper.load(value);
	}
}