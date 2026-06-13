import GenericPopupMenu from '../../components/GenericPopupMenu';
import MultiSelect from '../../tippler_ui/MultiSelect';
import Checkbox from '../../tippler_ui/Checkbox';
import TextBox from '../../tippler_ui/TextBox';
import Button from '../../tippler_ui/Button';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import _createImageHoverTextButton from '../../ui_core/_createImageHoverTextButton';
import i from '../../ui_core/i';
import './UserProfilePictureOptionsMenu.css';
export default class UserProfilePictureOptionsMenu extends GenericPopupMenu{
  constructor({
    model
  }) {
    super({
		model,
		className: 'user-profile-picture-options-dialog',
		title: 'Picture Settings',
		hideOnClickedOff:true,
		hasBlocker:true
    });
    this._model = model;
    const disposes = this._disposes;
	this._changedChanged = this._changedChanged.bind(this);
	this.dispose = this.dispose.bind(this);
    this._multiSelectVisibleTo = new MultiSelect({
      model,
      className: 'visible-to',
      defaultAbove: true,
      propertyNameSelectedValues: 'visibleTo',
      propertyNameItems: 'visibleTos',
      itemTextName: 'text',
      itemValueName: 'value'
    });
    this._checkbox = new Checkbox({
      model,
      className: 'set-as-main',
      propertyNameValue: 'setAsMain',
      text: 'Set as profile picture',
	  clickAllOver:true
    });
    this._textBoxDescription = new TextBox({
      model,
      className: 'description',
      placeholder: 'Description...',
      isTextArea: false,
      propertyName: 'description',
      autoHeight: false,
      singleLine: true
    });
    [this._multiSelectVisibleTo, this._textBoxDescription, this._checkbox].forEach(e => 
		this._innerElement.appendChild(e.element));
    this._buttonSave = new Button({
		className:'button-save', model, img:i('Save'),
		imgHovering:i('SaveHover'), imgDisabled:i('Save'),
		propertyNameDisabled:'saveDisabled', click:model.save, text:'Save'
	});
    this._innerElement.appendChild(this._buttonSave.getElement());
	this._additionalElements = [this._multiSelectVisibleTo.itemsElement];
	PropertyBindingFactory.standard(this, model, 'saveDisabled', this._changedChanged);
  }
  get element() {
    return this._element;
  }
  dispose(){
	  super.dispose();
	  this._buttonSave?.dispose();
  }
  _changedChanged(value){
	this._buttonSave.disabled = !value;
	if(value)
		this._element.classList.add('changed');
	else
		this._element.classList.remove('changed');
  }
}