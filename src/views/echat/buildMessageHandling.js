export default function buildMessageHandling({
	self, element, latestAtBottomElseTop,
	createMessageGroup, createMessage, callbackChanged
}){
	const
		disposes = self._disposes,
		model = self._model;		
	self._handleGroup = 
		latestAtBottomElseTop
		?({model, insertIndex, append})=>{
			const group = createMessageGroup({
				model, 
				callbackChanged,
				createMessage});
			if(append){
				element.appendChild(group.element);
			}
			else{
				element.insertBefore(group.element, element.childNodes[insertIndex]);
			}
		}
		:({model, insertIndex, append})=>{
			const group = createMessageGroup({
				model, 
				callbackChanged,
				createMessage
			});
			if(append){
				element.insertBefore(group.element, element.firstChild);
			}
			else{
				const toComeAfter = element.childNodes[element.childNodes.length - insertIndex];
				if(toComeAfter)
					element.insertBefore(group.element, toComeAfter);
				else
					element.appendChild(group.element);
			}
		};
		self._handleGroup = self._handleGroup.bind(self);
		disposes.push(model.addEventListener('group', self._handleGroup));
}